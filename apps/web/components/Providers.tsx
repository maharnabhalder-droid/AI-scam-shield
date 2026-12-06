'use client';

import React from 'react';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from 'next-themes';
import { I18nProvider } from '../lib/i18n';

export function Providers({
  children,
  nonce,
}: {
  children: React.ReactNode;
  nonce?: string;
}) {
  return (
    <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem nonce={nonce}>
      <I18nProvider>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </I18nProvider>
    </ThemeProvider>
  );
}
