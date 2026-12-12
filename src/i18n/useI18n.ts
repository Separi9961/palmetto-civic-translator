import { useEffect, useState } from 'react';
import en from './en.json';
import es from './es.json';
import type { Language } from '../types/agenda';

const STORAGE_KEY = 'palmetto-civic-lang';

export type Translations = typeof en;

const DICTIONARIES: Record<Language, Translations> = {
  en,
  es,
};

function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'es') {
      return saved;
    }
  } catch {
    // Ignore storage access restrictions
  }
  return 'en';
}

export function useI18n() {
  const [language, setLanguage] = useState<Language>(getInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Ignore storage access restrictions
    }
  }, [language]);

  return {
    language,
    setLanguage,
    t: DICTIONARIES[language],
  };
}
