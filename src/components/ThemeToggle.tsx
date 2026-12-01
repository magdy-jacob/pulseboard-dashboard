'use client';

import { useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';
import { motion } from 'motion/react';
import { useI18n } from '@/lib/i18n';

const THEME_KEY = 'pulseboard-theme';
const THEME_EVENT = 'pulseboard-theme-change';

function subscribe(cb: () => void) {
  window.addEventListener(THEME_EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(THEME_EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

function getSnapshot(): boolean {
  try {
    return localStorage.getItem(THEME_KEY) !== 'light';
  } catch {
    return true;
  }
}

function getServerSnapshot(): boolean {
  return true;
}

export function useThemeMode() {
  const dark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function setDark(next: boolean) {
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
    } catch {
      /* demo */
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  function toggle() {
    setDark(!dark);
  }

  return { dark, setDark, toggle };
}

export function ThemeToggle() {
  const { dark, toggle } = useThemeMode();
  const { t } = useI18n();

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? t.nav.switchToLight : t.nav.switchToDark}
      className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors hover:border-orange-500/60 hover:text-orange-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
    >
      <motion.span
        key={dark ? 'moon' : 'sun'}
        initial={{ rotate: -90, opacity: 0 }}
        animate={{ rotate: 0, opacity: 1 }}
        transition={{ duration: 0.25 }}
      >
        {dark ? <Moon size={16} /> : <Sun size={16} />}
      </motion.span>
    </button>
  );
}
