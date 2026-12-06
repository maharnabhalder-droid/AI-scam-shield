'use client';

import React from 'react';
import type { Verdict } from '@scam-shield/shared';

export type MascotState = 'idle' | 'scanning' | Verdict;

export function ShieldMascot({ state }: { state: MascotState }) {
  const color =
    state === 'Safe'
      ? 'var(--safe)'
      : state === 'Suspicious' || state === 'Uncertain'
        ? 'var(--warn)'
        : state === 'Dangerous'
          ? 'var(--danger)'
          : 'var(--primary)';

  const animClass =
    state === 'idle'
      ? 'animate-float'
      : state === 'Suspicious'
        ? 'animate-shake-once'
        : '';

  return (
    <div
      className={animClass}
      style={{
        width: 56,
        height: 56,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
      aria-hidden="true"
    >
      <svg width="52" height="52" viewBox="0 0 64 64" fill="none">
        {state === 'scanning' && (
          <circle
            cx="32"
            cy="32"
            r="28"
            stroke="var(--primary)"
            strokeWidth="2.5"
            strokeDasharray="18 10"
            className="animate-spin-slow"
            style={{ transformOrigin: '32px 32px' }}
          />
        )}
        <path
          d="M32 8L12 16V31C12 43.5 20.5 54.3 32 58C43.5 54.3 52 43.5 52 31V16L32 8Z"
          fill={color}
          fillOpacity="0.16"
          stroke={color}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {state === 'Safe' && (
          <path
            d="M23 33L29.5 39.5L42 26"
            stroke={color}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {(state === 'Suspicious' || state === 'Uncertain') && (
          <path
            d="M32 23V35M32 42V43"
            stroke={color}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        )}
        {state === 'Dangerous' && (
          <path
            d="M25 25L39 39M39 25L25 39"
            stroke={color}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        )}
        {(state === 'idle' || state === 'scanning') && (
          <circle cx="32" cy="32" r="5" fill={color} />
        )}
      </svg>
    </div>
  );
}
