'use client';

import React from 'react';
import { AlertOctagon, KeyRound, MonitorOff, PhoneCall, ShieldAlert } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { ShieldMascot } from './ShieldMascot';

export function SafetyPlaybook() {
  const { t } = useI18n();

  const rules = [
    {
      icon: <KeyRound size={18} style={{ color: 'var(--danger)' }} aria-hidden="true" />,
      title: t.playbook.rule1Title,
      desc: t.playbook.rule1Desc,
      accent: 'var(--danger)',
    },
    {
      icon: <ShieldAlert size={18} style={{ color: 'var(--warn)' }} aria-hidden="true" />,
      title: t.playbook.rule2Title,
      desc: t.playbook.rule2Desc,
      accent: 'var(--warn)',
    },
    {
      icon: <MonitorOff size={18} style={{ color: 'var(--primary)' }} aria-hidden="true" />,
      title: t.playbook.rule3Title,
      desc: t.playbook.rule3Desc,
      accent: 'var(--primary)',
    },
  ];

  return (
    <section
      className="glass-card"
      style={{
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '18px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <ShieldMascot state="idle" />
        <div>
          <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800 }}>{t.playbook.title}</h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '0.9rem', color: 'var(--muted)' }}>
            {t.playbook.subtitle}
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gap: '12px' }}>
        {rules.map((r) => (
          <div
            key={r.title}
            style={{
              padding: '14px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--glass-border)',
              borderLeft: `4px solid ${r.accent}`,
              backgroundColor: 'var(--surface)',
              display: 'flex',
              gap: '12px',
              alignItems: 'flex-start',
            }}
          >
            <div style={{ marginTop: '2px', flexShrink: 0 }}>{r.icon}</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{r.title}</div>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: 'var(--muted)' }}>
                {r.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          padding: '14px 16px',
          borderRadius: 'var(--radius-md)',
          backgroundColor: 'var(--danger-bg)',
          border: '1px solid var(--glass-border)',
          display: 'flex',
          gap: '12px',
          alignItems: 'flex-start',
        }}
      >
        <div style={{ display: 'flex', gap: '6px', color: 'var(--danger)', marginTop: '2px' }}>
          <AlertOctagon size={18} aria-hidden="true" />
          <PhoneCall size={18} aria-hidden="true" />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--danger)' }}>
            {t.playbook.emergencyTitle}
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem' }}>{t.playbook.emergencyDesc}</p>
        </div>
      </div>
    </section>
  );
}
