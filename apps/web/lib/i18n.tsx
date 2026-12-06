'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Language } from '@scam-shield/shared';
import en from '../messages/en.json';
import bn from '../messages/bn.json';
import hi from '../messages/hi.json';

export type Messages = typeof en;

const DICTIONARIES: Record<Language, Messages> = { en, bn, hi };
const STORAGE_KEY = 'scam-shield-lang';

interface I18nContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Messages;
}

const I18nContext = createContext<I18nContextValue>({
  language: 'en',
  setLanguage: () => {},
  t: en,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'bn' || saved === 'hi') {
        setLanguageState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <I18nContext.Provider value={{ language, setLanguage, t: DICTIONARIES[language] }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
