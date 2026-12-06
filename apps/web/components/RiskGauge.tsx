'use client';

import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, ShieldAlert } from 'lucide-react';
import type { Verdict } from '@scam-shield/shared';
import { useI18n } from '../lib/i18n';

interface RiskGaugeProps {
  score: number;
  verdict: Verdict;
}

export function RiskGauge({ score, verdict }: RiskGaugeProps) {
  const { t } = useI18n();
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplayScore(score);
      return;
    }

    let rafId = 0;
    const duration = 550;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(eased * score));
      if (progress < 1) rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [score]);

  const color =
    verdict === 'Safe'
      ? 'var(--safe)'
      : verdict === 'Suspicious' || verdict === 'Uncertain'
        ? 'var(--warn)'
        : 'var(--danger)';

  const badgeBg =
    verdict === 'Safe'
      ? 'var(--safe-bg)'
      : verdict === 'Suspicious' || verdict === 'Uncertain'
        ? 'var(--warn-bg)'
        : 'var(--danger-bg)';

  const radius = 56;
  const circumference = Math.PI * radius;
  const dashOffset = circumference - (displayScore / 100) * circumference;

  const VerdictIcon =
    verdict === 'Safe'
      ? CheckCircle2
      : verdict === 'Suspicious'
        ? AlertTriangle
        : verdict === 'Uncertain'
          ? HelpCircle
          : ShieldAlert;

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '20px' }}>
      <div style={{ position: 'relative', width: 140, height: 84 }}>
        <svg width="140" height="84" viewBox="0 0 140 84" aria-hidden="true">
          <path
            d="M 14 72 A 56 56 0 0 1 126 72"
            fill="none"
            stroke="var(--glass-border)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 14 72 A 56 56 0 0 1 126 72"
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingBottom: '4px',
          }}
        >
          <span style={{ fontSize: '1.65rem', fontWeight: 800, lineHeight: 1, color }}>
            {displayScore}
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>/ 100</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <span style={{ fontSize: '0.85rem', color: 'var(--muted)', fontWeight: 500 }}>
          {t.results.riskScoreLabel}
        </span>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            borderRadius: '999px',
            backgroundColor: badgeBg,
            color,
            fontWeight: 700,
            fontSize: '1.05rem',
          }}
        >
          <VerdictIcon size={20} aria-hidden="true" />
          <span>{t.verdicts[verdict]}</span>
        </div>
      </div>
    </div>
  );
}
