'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

export type AvatarState = 'neutral' | 'listening' | 'overwhelmed' | 'happy';

interface PixelAvatarProps {
  state: AvatarState;
  xp: number;
  level: number;
  onAnimationEnd?: () => void;
}

const AVATAR_IMAGES: Record<AvatarState, string> = {
  neutral:     '/images/avatar-neutral.png',
  listening:   '/images/avatar-listening.png',
  overwhelmed: '/images/avatar-overwhelmed.png',
  happy:       '/images/avatar-happy.png',
};

const STATE_CONFIG: Record<AvatarState, {
  label: string;
  sublabel: string;
  labelColor: string;
  dotColor: string;
  animClass: string;
}> = {
  neutral: {
    label: 'STANDBY',
    sublabel: 'Awaiting orders...',
    labelColor: 'var(--text-secondary)',
    dotColor: 'var(--teal)',
    animClass: '',
  },
  listening: {
    label: 'TRANSMITTING',
    sublabel: 'Audio feed active',
    labelColor: 'var(--status-warn)',
    dotColor: 'var(--status-warn)',
    animClass: 'anim-amber',
  },
  overwhelmed: {
    label: 'THREAT DETECTED',
    sublabel: 'Quest log updated',
    labelColor: 'var(--status-danger)',
    dotColor: 'var(--status-danger)',
    animClass: 'anim-danger',
  },
  happy: {
    label: 'OBJECTIVE CLEAR',
    sublabel: 'XP gained',
    labelColor: 'var(--status-ok)',
    dotColor: 'var(--status-ok)',
    animClass: 'anim-bounce',
  },
};

export default function PixelAvatar({ state, xp, level, onAnimationEnd }: PixelAvatarProps) {
  const [activeAnimClass, setActiveAnimClass] = useState('');
  const [prevState, setPrevState] = useState<AvatarState>(state);
  const config = STATE_CONFIG[state];

  useEffect(() => {
    if (state === prevState) return;

    if (state === 'happy') {
      setActiveAnimClass('anim-bounce');
      const t = setTimeout(() => {
        setActiveAnimClass('');
        onAnimationEnd?.();
      }, 600);
      return () => clearTimeout(t);
    }

    setActiveAnimClass(config.animClass);
    setPrevState(state);
  }, [state, prevState, config.animClass, onAnimationEnd]);

  useEffect(() => {
    setPrevState(state);
  }, [state]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

      {/* ── Avatar image + status ── */}
      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>

        {/* Avatar frame */}
        <div
          style={{
            position: 'relative',
            flexShrink: 0,
          }}
        >
          {/* Outer frame */}
          <div
            style={{
              padding: 3,
              background: 'var(--bg-void)',
              border: `1px solid ${
                state === 'listening'   ? 'var(--status-warn)'   :
                state === 'overwhelmed' ? 'var(--status-danger)' :
                state === 'happy'       ? 'var(--status-ok)'     :
                'var(--border-mid)'
              }`,
              position: 'relative',
            }}
          >
            {/* Corner accents — top-left */}
            <div style={{
              position: 'absolute', top: -1, left: -1,
              width: 8, height: 8,
              borderTop: '2px solid var(--accent)',
              borderLeft: '2px solid var(--accent)',
            }} />
            {/* Corner accents — bottom-right */}
            <div style={{
              position: 'absolute', bottom: -1, right: -1,
              width: 8, height: 8,
              borderBottom: '2px solid var(--accent)',
              borderRight: '2px solid var(--accent)',
            }} />

            <div className={activeAnimClass}>
              <Image
                src={AVATAR_IMAGES[state]}
                alt={`Operator: ${state}`}
                width={80}
                height={80}
                style={{
                  display: 'block',
                  imageRendering: 'pixelated',
                  objectFit: 'contain',
                }}
                priority
              />
            </div>
          </div>

          {/* Level badge */}
          <div style={{
            position: 'absolute',
            bottom: -6,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'var(--bg-void)',
            border: '1px solid var(--accent-dim)',
            padding: '1px 6px',
            whiteSpace: 'nowrap',
          }}>
            <span style={{
              fontFamily: 'var(--font-ui)',
              fontWeight: 700,
              fontSize: 10,
              letterSpacing: '0.12em',
              color: 'var(--accent)',
            }}>
              LVL {String(level).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Status info */}
        <div style={{ flex: 1, paddingTop: 4 }}>
          {/* Operator ID */}
          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 9,
            color: 'var(--text-dim)',
            letterSpacing: '0.1em',
            marginBottom: 4,
          }}>
            OPERATOR-001
          </div>

          {/* State label with dot */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <div className={state !== 'neutral' ? 'anim-blink' : ''} style={{
              width: 6, height: 6,
              borderRadius: '50%',
              backgroundColor: config.dotColor,
              flexShrink: 0,
              boxShadow: `0 0 6px ${config.dotColor}`,
            }} />
            <span style={{
              fontFamily: 'var(--font-ui)',
              fontWeight: 700,
              fontSize: 12,
              letterSpacing: '0.14em',
              color: config.labelColor,
              textTransform: 'uppercase',
            }}>
              {config.label}
            </span>
          </div>

          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 10,
            color: 'var(--text-dim)',
          }}>
            {config.sublabel}
          </div>

          {/* Listening waveform */}
          {state === 'listening' && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              marginTop: 8,
            }}>
              {[4, 8, 6, 10, 5, 9, 4, 7].map((h, i) => (
                <div
                  key={i}
                  style={{
                    width: 2,
                    height: h,
                    backgroundColor: 'var(--status-warn)',
                    borderRadius: 1,
                    opacity: 0.8,
                    animation: `blink ${0.3 + i * 0.07}s step-end infinite`,
                    animationDelay: `${i * 0.05}s`,
                  }}
                />
              ))}
              <span style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 9,
                color: 'var(--status-warn)',
                marginLeft: 4,
              }}>
                REC
              </span>
            </div>
          )}

          {/* Victory flash */}
          {state === 'happy' && (
            <div style={{
              marginTop: 6,
              fontFamily: 'var(--font-ui)',
              fontWeight: 700,
              fontSize: 11,
              letterSpacing: '0.1em',
              color: 'var(--status-ok)',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}>
              ▲ EXTRACTION SUCCESS
            </div>
          )}
        </div>
      </div>

      {/* ── XP Bar ── */}
      <XPBar xp={xp} level={level} />
    </div>
  );
}

function XPBar({ xp, level }: { xp: number; level: number }) {
  const xpPerLevel = 100;
  const currentXP  = xp % xpPerLevel;
  const pct        = (currentXP / xpPerLevel) * 100;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {/* Header row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span style={{
          fontFamily: 'var(--font-ui)',
          fontWeight: 600,
          fontSize: 10,
          letterSpacing: '0.16em',
          color: 'var(--text-dim)',
          textTransform: 'uppercase',
        }}>
          Experience
        </span>
        <span style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 10,
          color: 'var(--accent)',
        }}>
          {currentXP}<span style={{ color: 'var(--text-dim)' }}>/{xpPerLevel}</span>
        </span>
      </div>

      {/* Bar track */}
      <div className="arc-bar-track">
        <div
          className="arc-bar-fill arc-bar-xp"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Footer row */}
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 9,
          color: 'var(--text-dim)',
        }}>
          TOTAL: {xp} XP
        </span>
        <span style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 9,
          color: 'var(--text-dim)',
        }}>
          NEXT LVL: {xpPerLevel - currentXP} XP
        </span>
      </div>
    </div>
  );
}
