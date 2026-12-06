'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { AlertCircle, CheckSquare, Copy, Lightbulb, Link2, Shield } from 'lucide-react';
import type { ScanResult } from '@scam-shield/shared';
import { useI18n } from '../lib/i18n';
import { Button } from './Button';
import { RiskGauge } from './RiskGauge';
import { ShieldMascot } from './ShieldMascot';

const ConfettiBurst = dynamic(() => import('./ConfettiBurst').then((m) => m.ConfettiBurst), {
  ssr: false,
});

interface ResultPanelProps {
  result: ScanResult;
  onCopy: (text: string) => void;
}

export function ResultPanel({ result, onCopy }: ResultPanelProps) {
  const { t } = useI18n();

  const sourceLabel =
    result.source === 'hybrid'
      ? t.results.sourceHybrid
      : result.source === 'rules'
        ? t.results.sourceRules
        : t.results.sourceFallback;

  const buildSafeShareSummary = () => {
    const flags =
      result.redFlags.length > 0
        ? result.redFlags.map((f) => `- ${f.title}`).join('\n')
        : `- ${t.results.noRedFlags}`;
    const actions = result.actions.map((a, i) => `${i + 1}. ${a}`).join('\n');
    return [
      `AI Scam Shield Report`,
      `Verdict: ${t.verdicts[result.verdict]} (${result.riskScore}/100)`,
      `Summary: ${result.summary}`,
      `\nRed Flags:\n${flags}`,
      `\nRecommended Actions:\n${actions}`,
      `\nTip: ${result.spotTip}`,
    ].join('\n');
  };

  return (
    <motion.section
      aria-live="polite"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="glass-card"
      style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}
    >
      <ConfettiBurst active={result.verdict === 'Safe'} />

      {/* 1. Verdict + Animated Risk Gauge + Shield Mascot */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          paddingBottom: '16px',
          borderBottom: '1px solid var(--glass-border)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <ShieldMascot state={result.verdict} />
          <RiskGauge score={result.riskScore} verdict={result.verdict} />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          <span
            style={{
              fontSize: '0.8rem',
              padding: '4px 10px',
              borderRadius: '999px',
              border: '1px solid var(--glass-border)',
              color: 'var(--muted)',
            }}
          >
            {sourceLabel}
          </span>
          {result.cached && (
            <span
              style={{
                fontSize: '0.8rem',
                padding: '4px 10px',
                borderRadius: '999px',
                backgroundColor: 'var(--safe-bg)',
                color: 'var(--safe)',
                fontWeight: 600,
              }}
            >
              {t.results.cachedBadge}
            </span>
          )}
        </div>
      </div>

      {/* Summary */}
      <p style={{ margin: 0, fontSize: '1.05rem', fontWeight: 500 }}>{result.summary}</p>

      {/* Defanged non-clickable links */}
      {result.defangedLinks.length > 0 && (
        <div
          style={{
            padding: '14px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--glass-border)',
            backgroundColor: 'var(--surface)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontWeight: 700,
              fontSize: '0.9rem',
              marginBottom: '8px',
            }}
          >
            <Link2 size={16} aria-hidden="true" />
            <span>{t.results.defangedLinksHeading}</span>
          </div>
          <ul style={{ margin: 0, paddingLeft: '18px', display: 'grid', gap: '8px' }}>
            {result.defangedLinks.map((link) => (
              <li
                key={link}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                }}
              >
                <code
                  style={{
                    fontSize: '0.85rem',
                    wordBreak: 'break-all',
                    color: 'var(--danger)',
                  }}
                >
                  {link}
                </code>
                <Button
                  size="sm"
                  variant="ghost"
                  icon={<Copy size={14} aria-hidden="true" />}
                  onClick={() => onCopy(link)}
                  aria-label={`${t.results.copyLink}: ${link}`}
                >
                  {t.results.copyLink}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 2. Why this looks risky */}
      <div>
        <h2
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            margin: '0 0 12px 0',
            fontSize: '1.1rem',
          }}
        >
          <AlertCircle size={20} style={{ color: 'var(--warn)' }} aria-hidden="true" />
          <span>{t.results.whyRiskyHeading}</span>
        </h2>

        {result.redFlags.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--muted)' }}>{t.results.noRedFlags}</p>
        ) : (
          <div style={{ display: 'grid', gap: '10px' }}>
            {result.redFlags.map((flag, idx) => {
              const sevColor =
                flag.severity === 'high'
                  ? 'var(--danger)'
                  : flag.severity === 'medium'
                    ? 'var(--warn)'
                    : 'var(--primary)';
              return (
                <motion.div
                  key={flag.id + idx}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: Math.min(idx * 0.06, 0.3) }}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--glass-border)',
                    borderLeft: `4px solid ${sevColor}`,
                    backgroundColor: 'var(--surface)',
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{flag.title}</div>
                  <p style={{ margin: '4px 0 6px 0', fontSize: '0.9rem', color: 'var(--muted)' }}>
                    {flag.description}
                  </p>
                  {flag.matchedExcerpt && (
                    <div style={{ fontSize: '0.82rem' }}>
                      <span style={{ color: 'var(--muted)', marginRight: '6px' }}>
                        {t.results.matchedLabel}
                      </span>
                      <code
                        style={{
                          padding: '2px 6px',
                          borderRadius: '6px',
                          backgroundColor: 'var(--warn-bg)',
                          wordBreak: 'break-word',
                        }}
                      >
                        {flag.matchedExcerpt}
                      </code>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. What you should do */}
      <div>
        <h2
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            margin: '0 0 12px 0',
            fontSize: '1.1rem',
          }}
        >
          <CheckSquare size={20} style={{ color: 'var(--safe)' }} aria-hidden="true" />
          <span>{t.results.whatToDoHeading}</span>
        </h2>
        <ol style={{ margin: 0, paddingLeft: '20px', display: 'grid', gap: '8px' }}>
          {result.actions.map((action, idx) => (
            <li key={idx} style={{ fontSize: '0.96rem' }}>
              {action}
            </li>
          ))}
        </ol>
      </div>

      {/* 4. How to spot this scam next time */}
      <div
        style={{
          padding: '14px 16px',
          borderRadius: 'var(--radius-md)',
          backgroundColor: 'var(--safe-bg)',
          border: '1px solid var(--glass-border)',
          display: 'flex',
          gap: '12px',
          alignItems: 'flex-start',
        }}
      >
        <Lightbulb
          size={20}
          style={{ color: 'var(--safe)', flexShrink: 0, marginTop: '2px' }}
          aria-hidden="true"
        />
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '4px' }}>
            {t.results.spotTipHeading}
          </div>
          <p style={{ margin: 0, fontSize: '0.92rem' }}>{result.spotTip}</p>
        </div>
      </div>

      {/* 5. Copy/share-safe summary */}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          variant="secondary"
          icon={<Shield size={16} aria-hidden="true" />}
          onClick={() => onCopy(buildSafeShareSummary())}
        >
          {t.results.copySafeSummary}
        </Button>
      </div>
    </motion.section>
  );
}
