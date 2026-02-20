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
  neutral:    '/images/avatar-neutral.png',
  listening:  '/images/avatar-listening.png',
  overwhelmed:'/images/avatar-overwhelmed.png',
  happy:      '/images/avatar-happy.png',
};

const STATE_CONFIG: Record<AvatarState, {
  label: string;
  labelColor: string;
  statusText: string;
  glow: string;
}> = {
  neutral: {
    label: 'IDLE',
    labelColor: '#60a5fa',
    statusText: 'Awaiting input...',
    glow: '0 0 20px rgba(59, 130, 246, 0.5)',
  },
  listening: {
    label: 'LISTENING',
    labelColor: '#fbbf24',
    statusText: 'Processing audio...',
    glow: '0 0 25px rgba(234, 179, 8, 0.7)',
  },
  overwhelmed: {
    label: 'OVERWHELMED',
    labelColor: '#f87171',
    statusText: 'Quest log updated!',
    glow: '0 0 25px rgba(239, 68, 68, 0.6)',
  },
  happy: {
    label: 'VICTORY!',
    labelColor: '#4ade80',
    statusText: '+10 XP earned!',
    glow: '0 0 30px rgba(34, 197, 94, 0.8)',
  },
};

export default function PixelAvatar({ state, xp, level, onAnimationEnd }: PixelAvatarProps) {
  const [animClass, setAnimClass] = useState('');
  const [prevState, setPrevState] = useState<AvatarState>(state);
  const config = STATE_CONFIG[state];

  useEffect(() => {
    if (state !== prevState) {
      if (state === 'happy') {
        setAnimClass('animate-avatar-bounce');
        setTimeout(() => {
          setAnimClass('');
          onAnimationEnd?.();
        }, 700);
      } else if (state === 'listening') {
        setAnimClass('animate-avatar-pulse-yellow');
      } else if (state === 'overwhelmed') {
        setAnimClass('animate-avatar-pulse-red');
      } else {
        setAnimClass('');
      }
      setPrevState(state);
    }
  }, [state, prevState, onAnimationEnd]);

  return (
    <div className="flex flex-col gap-3">
      {/* Avatar pixel art */}
      <div className="flex items-center gap-4">
        <div
          className={`relative ${animClass}`}
          style={{
            filter: `drop-shadow(${config.glow})`,
          }}
        >
          <Image
            src={AVATAR_IMAGES[state]}
            alt={`Avatar: ${state}`}
            width={64}
            height={64}
            style={{
              imageRendering: 'pixelated',
              display: 'block',
            }}
            priority
          />

          {/* Listening sound waves */}
          {state === 'listening' && (
            <div className="absolute -right-5 top-1/2 -translate-y-1/2 flex flex-col gap-0.5">
              {[3, 5, 4, 6, 3].map((h, i) => (
                <div
                  key={i}
                  style={{
                    width: 2,
                    height: h * 2,
                    backgroundColor: '#ffd700',
                    borderRadius: 1,
                    animation: `blink ${0.4 + i * 0.1}s step-end infinite`,
                    animationDelay: `${i * 0.1}s`,
                  }}
                />
              ))}
            </div>
          )}

          {/* Happy stars */}
          {state === 'happy' && (
            <>
              <div
                className="absolute"
                style={{
                  top: -8,
                  left: -8,
                  fontSize: 10,
                  color: '#ffd700',
                  fontFamily: 'monospace',
                  animation: 'blink 0.3s step-end 3',
                }}
              >
                ★
              </div>
              <div
                className="absolute"
                style={{
                  top: -6,
                  right: -8,
                  fontSize: 8,
                  color: '#44ff44',
                  fontFamily: 'monospace',
                  animation: 'blink 0.3s step-end 3',
                  animationDelay: '0.15s',
                }}
              >
                ✦
              </div>
            </>
          )}
        </div>

        {/* Status info */}
        <div className="flex flex-col gap-2">
          <div style={{ fontSize: 7, color: config.labelColor, fontFamily: 'monospace', letterSpacing: '0.1em' }}>
            [{config.label}]
          </div>
          <div style={{ fontSize: 6, color: 'var(--text-dim)', fontFamily: 'monospace' }}>
            {config.statusText}
          </div>
        </div>
      </div>

      {/* XP & Level */}
      <XPBar xp={xp} level={level} />
    </div>
  );
}

function XPBar({ xp, level }: { xp: number; level: number }) {
  const xpPerLevel = 100;
  const currentXP = xp % xpPerLevel;
  const pct = (currentXP / xpPerLevel) * 100;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between items-center">
        <span style={{ fontSize: 7, color: 'var(--accent-cyan)', fontFamily: 'monospace' }}>
          LVL {level.toString().padStart(2, '0')}
        </span>
        <span style={{ fontSize: 6, color: 'var(--text-dim)', fontFamily: 'monospace' }}>
          {currentXP}/{xpPerLevel} XP
        </span>
      </div>

      {/* XP bar track */}
      <div
        style={{
          height: 10,
          backgroundColor: '#0d0d1a',
          border: '2px solid var(--border-color)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* XP fill */}
        <div
          className="xp-bar-fill"
          style={{
            height: '100%',
            width: `${pct}%`,
            background: 'linear-gradient(90deg, #1a4a1a, #44ff44, #88ff88)',
            imageRendering: 'pixelated',
          }}
        />
        {/* Segment lines */}
        {Array.from({ length: 9 }, (_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: 0,
              left: `${(i + 1) * 10}%`,
              width: 1,
              height: '100%',
              backgroundColor: '#0d0d1a',
              opacity: 0.5,
            }}
          />
        ))}
      </div>

      {/* Total XP */}
      <div style={{ fontSize: 6, color: 'var(--text-dim)', fontFamily: 'monospace', textAlign: 'right' }}>
        TOTAL XP: {xp}
      </div>
    </div>
  );
}
