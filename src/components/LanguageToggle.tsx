'use client';

import { Languages } from 'lucide-react';
import { motion } from 'motion/react';
import { useI18n } from '@/lib/i18n';

export function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { locale, toggleLocale, t } = useI18n();

  return (
    <button
      type="button"
      onClick={toggleLocale}
      aria-label={t.nav.switchLanguageAria}
      className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white text-xs font-semibold text-zinc-700 transition-colors hover:border-orange-500/60 hover:text-orange-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 ${
        compact ? 'px-2.5' : 'px-3'
      }`}
    >
      <Languages size={15} className="text-orange-500" />
      <motion.span
        key={locale}
        initial={{ y: -4, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        {t.nav.switchLanguage}
      </motion.span>
    </button>
  );
}
