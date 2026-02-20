'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Zap, RefreshCw, Volume2 } from 'lucide-react';
import PixelAvatar, { AvatarState } from './PixelAvatar';
import QuestLog, { Task } from './QuestLog';

// ─── Mock AI processor ────────────────────────────────────────────────────────

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  '[WERK]': ['meeting', 'rapport', 'email', 'collega', 'baas', 'project', 'deadline', 'presentatie', 'kantoor', 'werk', 'bellen', 'call', 'vergadering', 'boss', 'report', 'office', 'team'],
  '[PRIVE]': ['familie', 'thuis', 'boodschappen', 'huis', 'kinderen', 'verjaardag', 'vakantie', 'schoonmaken', 'koken', 'home', 'groceries', 'birthday', 'family', 'clean'],
  '[GEZONDHEID]': ['sporten', 'dokter', 'afspraak', 'gym', 'eten', 'slaap', 'medicijn', 'sport', 'doctor', 'health', 'exercise', 'sleep'],
  '[FINANCE]': ['rekening', 'belasting', 'betalen', 'geld', 'bank', 'factuur', 'invoice', 'money', 'pay', 'tax'],
  '[LEREN]': ['studeren', 'lezen', 'cursus', 'boek', 'tutorial', 'onderzoek', 'learn', 'study', 'read', 'research', 'course'],
};

function detectCategory(text: string): string {
  const lower = text.toLowerCase();
  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) return cat;
  }
  return '[MISC]';
}

function detectPriority(text: string): Task['priority'] {
  const lower = text.toLowerCase();
  const highWords = ['urgent', 'dringend', 'asap', 'vandaag', 'today', 'nu', 'now', 'deadline', 'kritiek', 'critical', 'belangrijk', 'important', '!!!', 'zo snel'];
  const lowWords = ['misschien', 'ooit', 'maybe', 'someday', 'later', 'eventueel', 'mogelijk', 'would be nice', 'kunnen we'];
  if (highWords.some((w) => lower.includes(w))) return 'HIGH';
  if (lowWords.some((w) => lower.includes(w))) return 'LOW';
  return 'MED';
}

function extractTasks(rawText: string): Task[] {
  if (!rawText.trim()) return [];

  const sentences = rawText
    .replace(/[.!?]+/g, '.\n')
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => s.length > 8);

  // De-duplicate and clean
  const unique = [...new Set(sentences)];

  return unique.slice(0, 12).map((sentence, i) => {
    const priority = detectPriority(sentence);
    const category = detectCategory(sentence);

    // Clean up sentence
    let text = sentence
      .replace(/^[-*•·]\s*/, '')
      .replace(/^\d+\.\s*/, '')
      .trim();

    // Capitalize first letter
    text = text.charAt(0).toUpperCase() + text.slice(1);

    // Remove trailing period
    text = text.replace(/\.$/, '');

    const xpByPriority = { HIGH: 20, MED: 10, LOW: 5 };

    return {
      id: `task-${Date.now()}-${i}`,
      text,
      completed: false,
      priority,
      xpReward: xpByPriority[priority],
      category,
    };
  });
}

// ─── Web Speech API types ─────────────────────────────────────────────────────

interface ISpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onstart: ((this: ISpeechRecognition, ev: Event) => unknown) | null;
  onend: ((this: ISpeechRecognition, ev: Event) => unknown) | null;
  onresult: ((this: ISpeechRecognition, ev: ISpeechRecognitionEvent) => unknown) | null;
  onerror: ((this: ISpeechRecognition, ev: ISpeechRecognitionErrorEvent) => unknown) | null;
}

interface ISpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface ISpeechRecognitionErrorEvent extends Event {
  error: string;
}

declare global {
  interface Window {
    SpeechRecognition: new () => ISpeechRecognition;
    webkitSpeechRecognition: new () => ISpeechRecognition;
  }
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────

export default function PixelQuestDashboard() {
  const [dumpText, setDumpText] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [avatarState, setAvatarState] = useState<AvatarState>('neutral');
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [statusMessage, setStatusMessage] = useState('SYSTEM READY');
  const [currentTime, setCurrentTime] = useState('');

  const recognitionRef = useRef<ISpeechRecognition | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Clock
  useEffect(() => {
    const update = () => {
      setCurrentTime(new Date().toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  // Speech recognition init
  useEffect(() => {
    const SpeechRecognitionAPI =
      typeof window !== 'undefined'
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : null;

    if (SpeechRecognitionAPI) {
      setSpeechSupported(true);
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'nl-NL';

      let finalTranscript = '';

      recognition.onstart = () => {
        finalTranscript = dumpText;
        setIsListening(true);
        setAvatarState('listening');
        setStatusMessage('MIC ACTIVE - SPEAK NOW...');
      };

      recognition.onresult = (event: ISpeechRecognitionEvent) => {
        let interim = '';
        let newFinal = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            newFinal += transcript + ' ';
          } else {
            interim += transcript;
          }
        }

        finalTranscript += newFinal;
        setDumpText(finalTranscript + interim);
      };

      recognition.onerror = (event: ISpeechRecognitionErrorEvent) => {
        console.error('Speech error:', event.error);
        setIsListening(false);
        setAvatarState(tasks.length > 0 ? 'overwhelmed' : 'neutral');
        setStatusMessage(`MIC ERROR: ${event.error.toUpperCase()}`);
      };

      recognition.onend = () => {
        setIsListening(false);
        if (tasks.length > 0) {
          setAvatarState('overwhelmed');
        } else {
          setAvatarState('neutral');
        }
        setStatusMessage('MIC STOPPED');
        setTimeout(() => setStatusMessage('SYSTEM READY'), 2000);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      recognitionRef.current?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep dumpText in sync for speech recognition closure
  useEffect(() => {
    if (recognitionRef.current && !isListening) {
      // No-op; just tracking
    }
  }, [dumpText, isListening]);

  const toggleListening = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error('Could not start recognition', e);
      }
    }
  };

  const processChaos = () => {
    if (!dumpText.trim()) {
      setStatusMessage('ERROR: INPUT BUFFER EMPTY');
      setTimeout(() => setStatusMessage('SYSTEM READY'), 2000);
      return;
    }

    setIsProcessing(true);
    setStatusMessage('PROCESSING CHAOS...');

    // Simulate AI processing delay
    setTimeout(() => {
      const newTasks = extractTasks(dumpText);

      if (newTasks.length === 0) {
        setStatusMessage('ERROR: COULD NOT PARSE INPUT');
        setTimeout(() => setStatusMessage('SYSTEM READY'), 2000);
        setIsProcessing(false);
        return;
      }

      setTasks(newTasks);
      setAvatarState('overwhelmed');
      setIsProcessing(false);
      setStatusMessage(`${newTasks.length} QUESTS GENERATED`);
      setTimeout(() => setStatusMessage('SYSTEM READY'), 3000);
    }, 800);
  };

  const toggleTask = useCallback(
    (id: string) => {
      setTasks((prev) => {
        const task = prev.find((t) => t.id === id);
        if (!task) return prev;

        const isCompleting = !task.completed;

        if (isCompleting) {
          // Grant XP
          const newXp = xp + task.xpReward;
          const newLevel = Math.floor(newXp / 100) + 1;
          setXp(newXp);
          if (newLevel > level) {
            setLevel(newLevel);
            setStatusMessage(`LEVEL UP! LVL ${newLevel}`);
            setTimeout(() => setStatusMessage('SYSTEM READY'), 3000);
          } else {
            setStatusMessage(`+${task.xpReward} XP EARNED!`);
            setTimeout(() => setStatusMessage('SYSTEM READY'), 2000);
          }

          setAvatarState('happy');
          setTimeout(() => {
            setTasks((current) => {
              const remaining = current.filter((t) => !t.completed || t.id === id);
              const stillHasOpen = remaining.some((t) => !t.completed && t.id !== id);
              setAvatarState(stillHasOpen ? 'overwhelmed' : 'neutral');
              return current;
            });
          }, 800);
        }

        return prev.map((t) => (t.id === id ? { ...t, completed: isCompleting } : t));
      });
    },
    [xp, level]
  );

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => {
      const next = prev.filter((t) => t.id !== id);
      if (next.length === 0) setAvatarState('neutral');
      else if (next.every((t) => t.completed)) setAvatarState('neutral');
      return next;
    });
  }, []);

  const clearAll = () => {
    setTasks([]);
    setDumpText('');
    setAvatarState('neutral');
    setStatusMessage('MEMORY CLEARED');
    setTimeout(() => setStatusMessage('SYSTEM READY'), 2000);
  };

  const pendingTasks = tasks.filter((t) => !t.completed).length;

  return (
    <div
      style={{
        minHeight: '100vh',
        padding: '16px',
        maxWidth: 1200,
        margin: '0 auto',
      }}
    >
      {/* ── Title bar ── */}
      <div
        className="pixel-border"
        style={{
          backgroundColor: '#0d0d2a',
          padding: '8px 16px',
          marginBottom: 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 7, color: '#4a4a6a', fontFamily: 'monospace' }}>▓▒░</span>
          <span style={{ fontSize: 11, color: 'var(--accent-cyan)', letterSpacing: '0.15em', textShadow: '0 0 10px #00ffff' }}>
            PIXEL QUEST
          </span>
          <span style={{ fontSize: 9, color: 'var(--text-dim)', letterSpacing: '0.1em' }}>
            BRAIN DUMP v1.0
          </span>
          <span style={{ fontSize: 7, color: '#4a4a6a', fontFamily: 'monospace' }}>░▒▓</span>
        </div>

        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <span style={{ fontSize: 7, color: 'var(--accent-green)', fontFamily: 'monospace' }}>
            {statusMessage}
            {statusMessage !== 'SYSTEM READY' && <span className="animate-blink"> _</span>}
          </span>
          <span style={{ fontSize: 7, color: 'var(--text-dim)', fontFamily: 'monospace' }}>
            {currentTime}
          </span>
        </div>
      </div>

      {/* ── Main grid ── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '280px 1fr',
          gridTemplateRows: 'auto 1fr',
          gap: 12,
          minHeight: 'calc(100vh - 120px)',
        }}
      >
        {/* ══ LEFT COLUMN ══ */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

          {/* Hero Zone */}
          <div
            className="pixel-border pixel-border-cyan scanlines"
            style={{
              backgroundColor: 'var(--bg-panel)',
              padding: '16px',
              position: 'relative',
            }}
          >
            <div className="section-header">◈ Hero Zone</div>

            {/* Avatar name plate */}
            <div
              style={{
                marginBottom: 12,
                padding: '4px 8px',
                backgroundColor: '#0d0d1a',
                border: '1px solid var(--border-color)',
                display: 'inline-block',
              }}
            >
              <span style={{ fontSize: 7, color: '#ffd700', fontFamily: 'monospace' }}>
                ★ HERO_001 ★
              </span>
            </div>

            <PixelAvatar
              state={avatarState}
              xp={xp}
              level={level}
              onAnimationEnd={() => {}}
            />

            {/* Stats */}
            <div
              style={{
                marginTop: 16,
                padding: '8px',
                backgroundColor: '#0d0d1a',
                border: '1px solid var(--border-color)',
              }}
            >
              <div style={{ fontSize: 6, color: 'var(--text-dim)', fontFamily: 'monospace', marginBottom: 4 }}>
                HERO STATS
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                {[
                  { label: 'QUESTS', value: tasks.length, color: 'var(--accent-cyan)' },
                  { label: 'DONE', value: tasks.filter((t) => t.completed).length, color: 'var(--accent-green)' },
                  { label: 'ACTIVE', value: pendingTasks, color: '#f87171' },
                  { label: 'LEVEL', value: level, color: '#ffd700' },
                ].map(({ label, value, color }) => (
                  <div key={label} style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 10, color, fontFamily: 'monospace' }}>{value}</div>
                    <div style={{ fontSize: 5, color: 'var(--text-dim)', fontFamily: 'monospace' }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Info panel */}
          <div
            className="pixel-border"
            style={{
              backgroundColor: 'var(--bg-panel)',
              padding: '12px',
              flex: 1,
            }}
          >
            <div className="section-header">◈ Status Log</div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {[
                { icon: '🎤', text: speechSupported ? 'Mic: ONLINE' : 'Mic: NO API', color: speechSupported ? 'var(--accent-green)' : '#f87171' },
                { icon: '🤖', text: 'AI: MOCK MODE', color: '#f59e0b' },
                { icon: '⚔', text: `Quests: ${tasks.length}`, color: 'var(--accent-cyan)' },
                { icon: '⭐', text: `Total XP: ${xp}`, color: '#ffd700' },
              ].map(({ icon, text, color }, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ fontSize: 10 }}>{icon}</span>
                  <span style={{ fontSize: 7, color, fontFamily: 'monospace' }}>{text}</span>
                </div>
              ))}
            </div>

            {/* Keyboard shortcut hints */}
            <div
              style={{
                marginTop: 12,
                padding: '8px',
                backgroundColor: '#0d0d1a',
                border: '1px dashed #2a2a4a',
              }}
            >
              <div style={{ fontSize: 6, color: 'var(--text-dim)', fontFamily: 'monospace', lineHeight: 2 }}>
                TIPS:<br />
                • Klik mic voor spraak<br />
                • Klik &quot;Verwerk&quot; voor taken<br />
                • Checkbox = +XP!
              </div>
            </div>
          </div>
        </div>

        {/* ══ RIGHT COLUMN ══ */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

          {/* Chaos Zone */}
          <div
            className={`pixel-border ${isListening ? 'pixel-border-yellow' : 'pixel-border-cyan'} scanlines`}
            style={{
              backgroundColor: 'var(--bg-panel)',
              padding: '16px',
              position: 'relative',
            }}
          >
            <div className="section-header">◈ Chaos Zone</div>

            {/* Textarea */}
            <textarea
              ref={textareaRef}
              value={dumpText}
              onChange={(e) => setDumpText(e.target.value)}
              placeholder={`Dump al je gedachten hier...\n\nBijv: "Ik moet dringend de rekeningen betalen, ook moet ik Tom bellen over het project, misschien ooit eens beginnen met sporten, en vandaag nog die email sturen naar de baas..."`}
              rows={8}
              style={{
                width: '100%',
                backgroundColor: '#0a0a18',
                color: 'var(--text-primary)',
                border: `2px solid ${isListening ? 'var(--accent-yellow)' : 'var(--border-color)'}`,
                padding: '12px',
                outline: 'none',
                fontSize: 10,
                lineHeight: 1.8,
                fontFamily: "'Press Start 2P', monospace",
                boxShadow: isListening ? 'inset 0 0 20px rgba(255, 215, 0, 0.1)' : 'inset 0 0 10px rgba(0,0,0,0.5)',
                transition: 'border-color 0.3s, box-shadow 0.3s',
              }}
            />

            {/* Character count */}
            <div style={{ textAlign: 'right', fontSize: 6, color: 'var(--text-dim)', fontFamily: 'monospace', marginTop: 4, marginBottom: 12 }}>
              {dumpText.length} CHARS | {dumpText.trim().split(/\s+/).filter(Boolean).length} WORDS
            </div>

            {/* Buttons row */}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {/* Mic button */}
              {speechSupported ? (
                <button
                  onClick={toggleListening}
                  className="pixel-btn animate-mic-pulse"
                  style={{
                    padding: '10px 16px',
                    backgroundColor: isListening ? 'rgba(255, 68, 68, 0.2)' : 'rgba(234, 179, 8, 0.1)',
                    borderColor: isListening ? 'var(--accent-red)' : '#f59e0b',
                    color: isListening ? 'var(--accent-red)' : '#f59e0b',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    animation: isListening ? 'micPulse 1s ease-in-out infinite' : 'none',
                    boxShadow: isListening
                      ? '0 0 0 0 rgba(255, 68, 68, 0.7), 2px 2px 0 #000'
                      : '2px 2px 0 #000',
                  }}
                >
                  {isListening ? <MicOff size={14} /> : <Mic size={14} />}
                  <span>{isListening ? 'STOP MIC' : 'DICTATIE'}</span>
                </button>
              ) : (
                <button
                  disabled
                  className="pixel-btn"
                  style={{
                    padding: '10px 16px',
                    backgroundColor: 'rgba(74, 74, 106, 0.2)',
                    borderColor: '#4a4a6a',
                    color: '#4a4a6a',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    cursor: 'not-allowed',
                    boxShadow: '2px 2px 0 #000',
                  }}
                >
                  <MicOff size={14} />
                  <span>GEEN MIC</span>
                </button>
              )}

              {/* Process button */}
              <button
                onClick={processChaos}
                disabled={isProcessing || !dumpText.trim()}
                className="pixel-btn"
                style={{
                  padding: '10px 20px',
                  backgroundColor: isProcessing
                    ? 'rgba(74, 74, 106, 0.2)'
                    : dumpText.trim()
                    ? 'rgba(0, 255, 255, 0.1)'
                    : 'rgba(74, 74, 106, 0.1)',
                  borderColor: isProcessing
                    ? '#4a4a6a'
                    : dumpText.trim()
                    ? 'var(--accent-cyan)'
                    : '#4a4a6a',
                  color: isProcessing
                    ? '#4a4a6a'
                    : dumpText.trim()
                    ? 'var(--accent-cyan)'
                    : '#4a4a6a',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  cursor: isProcessing || !dumpText.trim() ? 'not-allowed' : 'pointer',
                  boxShadow: dumpText.trim() && !isProcessing
                    ? '2px 2px 0 #000, 0 0 15px rgba(0, 255, 255, 0.3)'
                    : '2px 2px 0 #000',
                  flex: 1,
                  justifyContent: 'center',
                  textShadow: dumpText.trim() && !isProcessing ? '0 0 10px #00ffff' : 'none',
                }}
              >
                {isProcessing ? (
                  <>
                    <RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} />
                    <span>VERWERKEN...</span>
                  </>
                ) : (
                  <>
                    <Zap size={14} />
                    <span>⚡ VERWERK CHAOS</span>
                  </>
                )}
              </button>

              {/* Clear button */}
              {(tasks.length > 0 || dumpText) && (
                <button
                  onClick={clearAll}
                  className="pixel-btn"
                  style={{
                    padding: '10px 12px',
                    backgroundColor: 'rgba(139, 0, 0, 0.1)',
                    borderColor: '#7f1d1d',
                    color: '#ef4444',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    boxShadow: '2px 2px 0 #000',
                    fontSize: 7,
                  }}
                >
                  <Volume2 size={12} />
                  RESET
                </button>
              )}
            </div>

            {/* Listening indicator */}
            {isListening && (
              <div
                style={{
                  marginTop: 10,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 10px',
                  backgroundColor: 'rgba(255, 68, 68, 0.1)',
                  border: '1px solid rgba(255, 68, 68, 0.4)',
                }}
              >
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: '#ff4444',
                    animation: 'micPulse 1s ease-in-out infinite',
                    boxShadow: '0 0 6px #ff4444',
                  }}
                />
                <span style={{ fontSize: 7, color: '#ef4444', fontFamily: 'monospace' }}>
                  REC • SPREEK NU... KLIK NOGMAALS OM TE STOPPEN
                </span>
              </div>
            )}
          </div>

          {/* Quest Log */}
          <div
            className={`pixel-border ${pendingTasks > 0 ? 'pixel-border-red' : ''} scanlines`}
            style={{
              backgroundColor: 'var(--bg-panel)',
              padding: '16px',
              position: 'relative',
              flex: 1,
              minHeight: 300,
            }}
          >
            <QuestLog
              tasks={tasks}
              onToggleTask={toggleTask}
              onDeleteTask={deleteTask}
            />
          </div>
        </div>
      </div>

      {/* ── Footer ── */}
      <div style={{ textAlign: 'center', marginTop: 12, padding: '8px' }}>
        <span style={{ fontSize: 6, color: '#2a2a4a', fontFamily: 'monospace' }}>
          PIXEL QUEST BRAIN DUMP v1.0 | MOCK AI ENGINE | PRESS START 2P FONT | ©2026
        </span>
      </div>

      {/* CSS for spin animation */}
      <style jsx global>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
