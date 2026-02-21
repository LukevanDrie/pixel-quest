'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Zap, RotateCcw, Radio } from 'lucide-react';
import PixelAvatar, { AvatarState } from './PixelAvatar';
import QuestLog, { Task } from './QuestLog';

// ─── Mock AI — intel processor ────────────────────────────────────────────────

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  '[WERK]':       ['meeting', 'rapport', 'email', 'collega', 'baas', 'project', 'deadline', 'presentatie', 'kantoor', 'werk', 'bellen', 'call', 'vergadering', 'boss', 'report', 'office', 'team'],
  '[PRIVE]':      ['familie', 'thuis', 'boodschappen', 'huis', 'kinderen', 'verjaardag', 'vakantie', 'schoonmaken', 'koken', 'home', 'groceries', 'birthday', 'family', 'clean'],
  '[GEZONDHEID]': ['sporten', 'dokter', 'afspraak', 'gym', 'eten', 'slaap', 'medicijn', 'sport', 'doctor', 'health', 'exercise', 'sleep'],
  '[FINANCE]':    ['rekening', 'belasting', 'betalen', 'geld', 'bank', 'factuur', 'invoice', 'money', 'pay', 'tax'],
  '[INTEL]':      ['studeren', 'lezen', 'cursus', 'boek', 'tutorial', 'onderzoek', 'learn', 'study', 'read', 'research', 'course'],
};

function detectCategory(text: string): string {
  const lower = text.toLowerCase();
  for (const [cat, kws] of Object.entries(CATEGORY_KEYWORDS)) {
    if (kws.some(kw => lower.includes(kw))) return cat;
  }
  return '[MISC]';
}

function detectPriority(text: string): Task['priority'] {
  const lower = text.toLowerCase();
  const high = ['urgent', 'dringend', 'asap', 'vandaag', 'today', 'nu', 'now', 'deadline', 'kritiek', 'critical', 'belangrijk', 'important', '!!!', 'zo snel'];
  const low  = ['misschien', 'ooit', 'maybe', 'someday', 'later', 'eventueel', 'mogelijk', 'would be nice', 'kunnen we'];
  if (high.some(w => lower.includes(w))) return 'HIGH';
  if (low.some(w => lower.includes(w)))  return 'LOW';
  return 'MED';
}

function extractTasks(raw: string): Task[] {
  if (!raw.trim()) return [];
  const sentences = raw
    .replace(/[.!?]+/g, '.\n')
    .split('\n')
    .map(s => s.trim())
    .filter(s => s.length > 8);

  const unique = [...new Set(sentences)];
  const xpMap  = { HIGH: 20, MED: 10, LOW: 5 };

  return unique.slice(0, 12).map((s, i) => {
    const priority = detectPriority(s);
    const category = detectCategory(s);
    let text = s.replace(/^[-*•·]\s*/, '').replace(/^\d+\.\s*/, '').trim();
    text = text.charAt(0).toUpperCase() + text.slice(1);
    text = text.replace(/\.$/, '');
    return {
      id: `task-${Date.now()}-${i}`,
      text, priority, category,
      completed: false,
      xpReward: xpMap[priority],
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
  onstart:  ((this: ISpeechRecognition, ev: Event) => unknown) | null;
  onend:    ((this: ISpeechRecognition, ev: Event) => unknown) | null;
  onresult: ((this: ISpeechRecognition, ev: ISpeechRecognitionEvent) => unknown) | null;
  onerror:  ((this: ISpeechRecognition, ev: ISpeechRecognitionErrorEvent) => unknown) | null;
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

// ─── Dashboard ────────────────────────────────────────────────────────────────

export default function PixelQuestDashboard() {
  const [dumpText,      setDumpText]      = useState('');
  const [tasks,         setTasks]         = useState<Task[]>([]);
  const [avatarState,   setAvatarState]   = useState<AvatarState>('neutral');
  const [xp,            setXp]            = useState(0);
  const [level,         setLevel]         = useState(1);
  const [isListening,   setIsListening]   = useState(false);
  const [isProcessing,  setIsProcessing]  = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [statusMsg,     setStatusMsg]     = useState('SYSTEM ONLINE');
  const [statusOk,      setStatusOk]      = useState(true);
  const [currentTime,   setCurrentTime]   = useState('');

  const recognitionRef = useRef<ISpeechRecognition | null>(null);

  // Clock
  useEffect(() => {
    const tick = () => setCurrentTime(
      new Date().toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    );
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Speech API init
  useEffect(() => {
    const API = typeof window !== 'undefined'
      ? (window.SpeechRecognition || window.webkitSpeechRecognition)
      : null;
    if (!API) return;

    setSpeechSupported(true);
    const rec = new API();
    rec.continuous      = true;
    rec.interimResults  = true;
    rec.lang            = 'nl-NL';

    let finalSoFar = '';

    rec.onstart = () => {
      finalSoFar = dumpText;
      setIsListening(true);
      setAvatarState('listening');
      setStatusMsg('AUDIO FEED ACTIVE');
      setStatusOk(true);
    };

    rec.onresult = (ev: ISpeechRecognitionEvent) => {
      let interim = '';
      let newFinal = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const t = ev.results[i][0].transcript;
        if (ev.results[i].isFinal) newFinal += t + ' ';
        else interim += t;
      }
      finalSoFar += newFinal;
      setDumpText(finalSoFar + interim);
    };

    rec.onerror = (ev: ISpeechRecognitionErrorEvent) => {
      setIsListening(false);
      setAvatarState(tasks.length > 0 ? 'overwhelmed' : 'neutral');
      setStatusMsg(`MIC ERROR: ${ev.error.toUpperCase()}`);
      setStatusOk(false);
    };

    rec.onend = () => {
      setIsListening(false);
      setAvatarState(tasks.length > 0 ? 'overwhelmed' : 'neutral');
      setStatusMsg('FEED TERMINATED');
      setStatusOk(true);
      setTimeout(() => { setStatusMsg('SYSTEM ONLINE'); setStatusOk(true); }, 2000);
    };

    recognitionRef.current = rec;
    return () => rec.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) return;
    if (isListening) recognitionRef.current.stop();
    else {
      try { recognitionRef.current.start(); }
      catch (e) { console.error(e); }
    }
  };

  const processIntel = () => {
    if (!dumpText.trim()) {
      setStatusMsg('ERROR: INTEL BUFFER EMPTY');
      setStatusOk(false);
      setTimeout(() => { setStatusMsg('SYSTEM ONLINE'); setStatusOk(true); }, 2500);
      return;
    }
    setIsProcessing(true);
    setStatusMsg('PROCESSING INTEL...');
    setStatusOk(true);

    setTimeout(() => {
      const newTasks = extractTasks(dumpText);
      if (!newTasks.length) {
        setStatusMsg('ERROR: PARSE FAILURE');
        setStatusOk(false);
        setTimeout(() => { setStatusMsg('SYSTEM ONLINE'); setStatusOk(true); }, 2500);
        setIsProcessing(false);
        return;
      }
      setTasks(newTasks);
      setAvatarState('overwhelmed');
      setIsProcessing(false);
      setStatusMsg(`${newTasks.length} OBJECTIVES GENERATED`);
      setStatusOk(true);
      setTimeout(() => { setStatusMsg('SYSTEM ONLINE'); setStatusOk(true); }, 3000);
    }, 700);
  };

  const toggleTask = useCallback((id: string) => {
    setTasks(prev => {
      const task = prev.find(t => t.id === id);
      if (!task) return prev;
      const completing = !task.completed;

      if (completing) {
        setXp(prevXp => {
          const newXp  = prevXp + task.xpReward;
          const newLvl = Math.floor(newXp / 100) + 1;
          setLevel(prevLvl => {
            if (newLvl > prevLvl) {
              setStatusMsg(`LEVEL UP — RANK ${newLvl}`);
              setStatusOk(true);
              setTimeout(() => { setStatusMsg('SYSTEM ONLINE'); setStatusOk(true); }, 3000);
            }
            return newLvl;
          });
          return newXp;
        });

        setAvatarState('happy');
        setStatusMsg(`+${task.xpReward} XP — OBJECTIVE SECURED`);
        setStatusOk(true);

        setTimeout(() => {
          setTasks(curr => {
            const remaining = curr.filter(t => !t.completed || t.id === id);
            const hasOpen   = remaining.some(t => !t.completed && t.id !== id);
            setAvatarState(hasOpen ? 'overwhelmed' : 'neutral');
            setStatusMsg('SYSTEM ONLINE');
            setStatusOk(true);
            return curr;
          });
        }, 700);
      }

      return prev.map(t => t.id === id ? { ...t, completed: completing } : t);
    });
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks(prev => {
      const next = prev.filter(t => t.id !== id);
      if (!next.length || next.every(t => t.completed)) setAvatarState('neutral');
      return next;
    });
  }, []);

  const clearAll = () => {
    setTasks([]);
    setDumpText('');
    setAvatarState('neutral');
    setStatusMsg('MEMORY WIPED');
    setStatusOk(true);
    setTimeout(() => { setStatusMsg('SYSTEM ONLINE'); setStatusOk(true); }, 2000);
  };

  const pending = tasks.filter(t => !t.completed).length;

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      padding: '12px 16px',
      maxWidth: 1280,
      margin: '0 auto',
      gap: 10,
    }}>

      {/* ══ TOP BAR ══ */}
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid var(--border-mid)',
        paddingBottom: 10,
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {/* Accent stripe */}
          <div style={{ width: 4, height: 28, backgroundColor: 'var(--accent)', flexShrink: 0 }} />
          <div>
            <div style={{
              fontFamily: 'var(--font-ui)',
              fontWeight: 700,
              fontSize: 20,
              letterSpacing: '0.2em',
              color: 'var(--text-bright)',
              lineHeight: 1,
              textTransform: 'uppercase',
            }}>
              Brain Dump
            </div>
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 9,
              color: 'var(--accent)',
              letterSpacing: '0.25em',
              marginTop: 2,
            }}>
              FIELD INTEL PROCESSOR // v2.0
            </div>
          </div>
        </div>

        {/* Right side — status + clock */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          {/* Status indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              className={statusMsg !== 'SYSTEM ONLINE' ? 'anim-blink' : ''}
              style={{
                width: 6, height: 6,
                borderRadius: '50%',
                backgroundColor: statusOk ? 'var(--status-ok)' : 'var(--status-danger)',
                boxShadow: `0 0 6px ${statusOk ? 'var(--status-ok)' : 'var(--status-danger)'}`,
              }}
            />
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              color: statusOk ? 'var(--text-secondary)' : 'var(--status-danger)',
              letterSpacing: '0.1em',
            }}>
              {statusMsg}
            </span>
          </div>

          {/* Separator */}
          <div style={{ width: 1, height: 20, backgroundColor: 'var(--border-mid)' }} />

          {/* Clock */}
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 12,
            color: 'var(--text-dim)',
            letterSpacing: '0.08em',
          }}>
            {currentTime}
          </span>
        </div>
      </header>

      {/* ══ MAIN GRID ══ */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '300px 1fr',
        gap: 10,
        flex: 1,
        minHeight: 0,
      }}>

        {/* ── LEFT COLUMN ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>

          {/* Operator panel */}
          <div
            className="arc-panel arc-panel-accent arc-scanlines arc-noise"
            style={{ padding: '16px' }}
          >
            {/* Panel header */}
            <div className="arc-section-header">
              <span style={{
                fontFamily: 'var(--font-ui)',
                fontWeight: 700,
                fontSize: 11,
                letterSpacing: '0.2em',
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
              }}>
                Operator Status
              </span>
              <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Radio size={10} style={{ color: 'var(--accent)' }} />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--accent)' }}>
                  ONLINE
                </span>
              </div>
            </div>

            <PixelAvatar
              state={avatarState}
              xp={xp}
              level={level}
              onAnimationEnd={() => {}}
            />
          </div>

          {/* Mission stats */}
          <div className="arc-panel" style={{ padding: '14px' }}>
            <div className="arc-section-header">
              <span style={{
                fontFamily: 'var(--font-ui)',
                fontWeight: 700,
                fontSize: 11,
                letterSpacing: '0.2em',
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
              }}>
                Mission Data
              </span>
            </div>

            {/* Stat grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
              {[
                { label: 'OBJECTIVES', value: tasks.length,                               color: 'var(--text-primary)' },
                { label: 'SECURED',    value: tasks.filter(t => t.completed).length,       color: 'var(--status-ok)'   },
                { label: 'ACTIVE',     value: pending,                                     color: pending > 0 ? 'var(--status-danger)' : 'var(--text-dim)' },
                { label: 'RANK',       value: `LVL ${level}`,                              color: 'var(--accent)'      },
              ].map(({ label, value, color }) => (
                <div
                  key={label}
                  style={{
                    backgroundColor: 'var(--bg-void)',
                    border: '1px solid var(--border-dim)',
                    padding: '8px 10px',
                  }}
                >
                  <div style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 16,
                    fontWeight: 700,
                    color,
                    lineHeight: 1,
                    marginBottom: 4,
                  }}>
                    {value}
                  </div>
                  <div style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 8,
                    color: 'var(--text-dim)',
                    letterSpacing: '0.1em',
                  }}>
                    {label}
                  </div>
                </div>
              ))}
            </div>

            {/* System checklist */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {[
                { label: 'INTEL ENGINE',   ok: true,             value: 'MOCK AI' },
                { label: 'AUDIO FEED',     ok: speechSupported,  value: speechSupported ? 'READY' : 'NO API' },
                { label: 'OBJECTIVES',     ok: tasks.length > 0, value: `${tasks.length} LOADED` },
                { label: 'XP TRACKER',     ok: true,             value: `${xp} TOTAL` },
              ].map(({ label, ok, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-dim)', letterSpacing: '0.08em' }}>
                    {label}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <div style={{
                      width: 4, height: 4,
                      borderRadius: '50%',
                      backgroundColor: ok ? 'var(--status-ok)' : 'var(--status-danger)',
                    }} />
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: ok ? 'var(--teal)' : 'var(--status-danger)' }}>
                      {value}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── RIGHT COLUMN ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0 }}>

          {/* Intel input — Chaos Zone */}
          <div
            className={`arc-panel arc-scanlines ${isListening ? 'arc-panel-accent' : ''}`}
            style={{ padding: '16px' }}
          >
            <div className="arc-section-header">
              <span style={{
                fontFamily: 'var(--font-ui)',
                fontWeight: 700,
                fontSize: 11,
                letterSpacing: '0.2em',
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
              }}>
                Intel Input
              </span>
              <span style={{
                marginLeft: 'auto',
                fontFamily: 'var(--font-mono)',
                fontSize: 9,
                color: 'var(--text-dim)',
              }}>
                {dumpText.length} CH / {dumpText.trim().split(/\s+/).filter(Boolean).length} WD
              </span>
            </div>

            {/* Textarea */}
            <textarea
              value={dumpText}
              onChange={e => setDumpText(e.target.value)}
              rows={7}
              placeholder={`Enter field intel here...\n\nExample: "Need to urgently call HQ about the project deadline, also pay the invoices today, maybe someday start training again, and send that report to the commander..."`}
              style={{
                borderColor: isListening ? 'var(--status-warn)' : undefined,
                marginBottom: 12,
              }}
            />

            {/* Active listen indicator */}
            {isListening && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 12px',
                backgroundColor: 'rgba(200, 74, 58, 0.08)',
                border: '1px solid rgba(200, 74, 58, 0.3)',
                marginBottom: 12,
              }}>
                <div
                  className="anim-mic-ring"
                  style={{
                    width: 7, height: 7,
                    borderRadius: '50%',
                    backgroundColor: 'var(--status-danger)',
                    flexShrink: 0,
                  }}
                />
                <span style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  color: 'var(--status-danger)',
                  letterSpacing: '0.1em',
                }}>
                  RECORDING — CLICK MIC TO STOP
                </span>
              </div>
            )}

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>

              {/* Mic button */}
              {speechSupported ? (
                <button
                  onClick={toggleListening}
                  className={`arc-btn ${isListening ? 'arc-btn-danger' : 'arc-btn-secondary'}`}
                >
                  {isListening ? <MicOff size={14} /> : <Mic size={14} />}
                  {isListening ? 'STOP FEED' : 'AUDIO FEED'}
                </button>
              ) : (
                <button disabled className="arc-btn arc-btn-secondary">
                  <MicOff size={14} /> NO MIC API
                </button>
              )}

              {/* Process button */}
              <button
                onClick={processIntel}
                disabled={isProcessing || !dumpText.trim()}
                className="arc-btn arc-btn-primary"
                style={{ flex: 1, justifyContent: 'center' }}
              >
                {isProcessing
                  ? <><Zap size={14} style={{ animation: 'spin 1s linear infinite' }} /> PROCESSING...</>
                  : <><Zap size={14} /> PROCESS INTEL</>
                }
              </button>

              {/* Clear button */}
              {(tasks.length > 0 || dumpText) && (
                <button
                  onClick={clearAll}
                  className="arc-btn arc-btn-danger"
                >
                  <RotateCcw size={13} /> WIPE
                </button>
              )}
            </div>
          </div>

          {/* Objective Log */}
          <div
            className={`arc-panel arc-scanlines ${pending > 0 ? 'arc-panel-danger' : ''}`}
            style={{
              padding: '16px',
              flex: 1,
              overflowY: 'auto',
              minHeight: 200,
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

      {/* ══ FOOTER ══ */}
      <footer style={{
        borderTop: '1px solid var(--border-dim)',
        paddingTop: 8,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--text-dim)', letterSpacing: '0.1em' }}>
          BRAIN DUMP // FIELD INTEL SYSTEM // ARC RAIDERS EDITION v2.0
        </span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--text-dim)', letterSpacing: '0.1em' }}>
          MOCK AI ENGINE ACTIVE
        </span>
      </footer>
    </div>
  );
}
