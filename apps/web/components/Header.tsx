'use client';

import React, { useEffect, useState } from 'react';
import { Moon, ShieldCheck, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import type { Language } from '@scam-shield/shared';
import { useI18n } from '../lib/i18n';

const LANGUAGES: Array<{ code: Language; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'bn', label: 'বাংলা' },
  { code: 'hi', label: 'हिन्दी' },
];

export function Header({ onNotify }: { onNotify: (msg: string) => void }) {
  const { resolvedTheme, setTheme } = useTheme();
  const { language, setLanguage, t } = useI18n();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === 'dark';

  const handleThemeToggle = () => {
    setTheme(isDark ? 'light' : 'dark');
    onNotify(t.themeChanged);
  };

  const handleLangChange = (code: Language) => {
    setLanguage(code);
    onNotify(t.languageChanged);
  };

  return (
    <header
      className="glass-card"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        padding: '14px 20px',
        marginBottom: '20px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <ShieldCheck size={28} style={{ color: 'var(--primary)' }} aria-hidden="true" />
        <div>
          <h1 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>{t.appTitle}</h1>
          <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--muted)' }}>
            {t.personaBadge}
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        <div
          role="group"
          aria-label="Language selector"
          style={{
            display: 'inline-flex',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--glass-border)',
            overflow: 'hidden',
          }}
        >
          {LANGUAGES.map((item) => {
            const active = language === item.code;
            return (
              <button
                key={item.code}
                type="button"
                aria-pressed={active}
                onClick={() => handleLangChange(item.code)}
                style={{
                  minHeight: '44px',
                  padding: '0 12px',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  backgroundColor: active ? 'var(--primary)' : 'transparent',
                  color: active ? 'var(--primary-text)' : 'var(--text)',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleThemeToggle}
          aria-label={isDark ? t.themeToggleLight : t.themeToggleDark}
          style={{
            minWidth: '44px',
            minHeight: '44px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--glass-border)',
            backgroundColor: 'var(--surface)',
            color: 'var(--text)',
            cursor: 'pointer',
          }}
        >
          {isDark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
}
