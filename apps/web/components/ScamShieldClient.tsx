'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Activity, Lock, Phone, ShieldCheck } from 'lucide-react';
import type { ScanRequest, ScanResult } from '@scam-shield/shared';
import { scanContentStream } from '../lib/api-client';
import { useI18n } from '../lib/i18n';
import { Header } from './Header';
import { SafetyPlaybook } from './SafetyPlaybook';
import { ScanForm } from './ScanForm';
import { ShieldMascot } from './ShieldMascot';
import { Toast, type ToastMessage } from './Toast';

const ResultPanel = dynamic(() => import('./ResultPanel').then((m) => m.ResultPanel), {
  ssr: false,
});

export function ScamShieldClient({ heroSection }: { heroSection?: React.ReactNode } = {}) {
  const { language, t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState('');
  const [streamedText, setStreamedText] = useState('');
  const [result, setResult] = useState<ScanResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = (text: string, tone: ToastMessage['tone'] = 'info') => {
    setToast({ id: String(Date.now()), text, tone });
  };

  const handleScan = async (payload: ScanRequest) => {
    setLoading(true);
    setErrorMsg('');
    setResult(null);
    setStreamedText('');
    setStage('normalizing');

    try {
      const finalResult = await scanContentStream(payload, {
        onStage: (s) => setStage(s),
        onToken: (chunk) => setStreamedText((prev) => prev + chunk),
      });
      setResult(finalResult);
      notify(t.results.scanCompleteToast, finalResult.verdict === 'Safe' ? 'success' : 'info');
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.errors.networkError;
      setErrorMsg(msg);
      notify(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(t.results.copiedToast, 'success');
    } catch {
      notify(t.errors.networkError, 'error');
    }
  };

  const stageLabel = (t.stages as Record<string, string>)[stage] || t.form.scanningButton;

  const telemetryItems = [
    { icon: <Activity size={16} style={{ color: 'var(--safe)' }} aria-hidden="true" />, label: t.dashboard.statusOnline },
    { icon: <Lock size={16} style={{ color: 'var(--primary)' }} aria-hidden="true" />, label: t.dashboard.zeroStorage },
    { icon: <ShieldCheck size={16} style={{ color: 'var(--primary)' }} aria-hidden="true" />, label: t.dashboard.ssrfGuard },
    { icon: <Phone size={16} style={{ color: 'var(--danger)' }} aria-hidden="true" />, label: t.dashboard.helpline },
  ];

  return (
    <main className="command-shell">
      <Header onNotify={(msg) => notify(msg)} />

      {/* Cyber-Defense Telemetry Strip */}
      {language === 'en' && heroSection ? (
        heroSection
      ) : (
        <section
          className="animate-fade-in-up"
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              gap: '8px',
            }}
          >
            <p style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700 }}>{t.appSubtitle}</p>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--muted)' }}>{t.privacyNote}</p>
          </div>

          <div className="telemetry-strip">
            {telemetryItems.map((item) => (
              <div
                key={item.label}
                className="glass-card"
                style={{
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                }}
              >
                {item.icon}
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 2-Column Command Center */}
      <div className="command-grid">
        <div className="glass-card-glow" style={{ borderRadius: 'var(--radius-lg)' }}>
          <ScanForm
            loading={loading}
            onSubmit={handleScan}
            onClear={() => {
              setResult(null);
              setErrorMsg('');
              setStreamedText('');
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {loading && (
            <section
              aria-live="polite"
              className="glass-card"
              style={{
                padding: '24px',
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
              }}
            >
              <ShieldMascot state="scanning" />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, marginBottom: '6px' }}>{stageLabel}</div>
                {streamedText ? (
                  <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.95rem' }}>
                    {streamedText}
                  </p>
                ) : (
                  <div
                    className="animate-skeleton"
                    style={{
                      height: '14px',
                      width: '75%',
                      borderRadius: '8px',
                      backgroundColor: 'var(--glass-border)',
                    }}
                  />
                )}
              </div>
            </section>
          )}

          {errorMsg && !loading && (
            <div
              role="alert"
              className="glass-card"
              style={{
                padding: '16px 20px',
                borderLeft: '4px solid var(--danger)',
                color: 'var(--danger)',
                fontWeight: 600,
              }}
            >
              {errorMsg}
            </div>
          )}

          {result && !loading && <ResultPanel result={result} onCopy={handleCopy} />}

          {!result && !loading && <SafetyPlaybook />}
        </div>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </main>
  );
}
