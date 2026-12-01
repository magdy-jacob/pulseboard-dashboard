'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from 'react';
import { Dictionary, Locale, TRANSLATIONS } from './translations';

const STORAGE_KEY = 'pulseboard-lang';
const LOCALE_EVENT = 'pulseboard-locale-change';

function subscribe(callback: () => void) {
  window.addEventListener(LOCALE_EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(LOCALE_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}

function getSnapshot(): Locale {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'ar' ? 'ar' : 'en';
  } catch {
    return 'en';
  }
}

function getServerSnapshot(): Locale {
  return 'en';
}

export function applyLocaleToDocument(next: Locale) {
  const dir = next === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.lang = next;
  document.documentElement.dir = dir;
}

interface I18nValue {
  locale: Locale;
  dir: 'ltr' | 'rtl';
  isRtl: boolean;
  t: Dictionary;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    applyLocaleToDocument(locale);
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore storage failure */
    }
    applyLocaleToDocument(next);
    window.dispatchEvent(new Event(LOCALE_EVENT));
  }, []);

  const toggleLocale = useCallback(() => {
    const current = getSnapshot();
    setLocale(current === 'ar' ? 'en' : 'ar');
  }, [setLocale]);

  const value = useMemo<I18nValue>(() => {
    const dir = locale === 'ar' ? 'rtl' : 'ltr';
    return {
      locale,
      dir,
      isRtl: locale === 'ar',
      t: TRANSLATIONS[locale],
      setLocale,
      toggleLocale,
    };
  }, [locale, setLocale, toggleLocale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
