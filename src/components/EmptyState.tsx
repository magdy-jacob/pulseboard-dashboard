'use client';

import { SearchX } from 'lucide-react';
import { motion } from 'motion/react';
import { useI18n } from '@/lib/i18n';

export function EmptyState({ onReset }: { onReset?: () => void }) {
  const { t } = useI18n();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-3 py-14 text-center"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-500/10 text-orange-500">
        <SearchX size={22} />
      </span>
      <p className="font-display font-bold">{t.orders.emptyTitle}</p>
      <p className="max-w-xs text-sm text-zinc-500 dark:text-zinc-400">{t.orders.emptyDesc}</p>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="mt-1 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-orange-500/30 transition-colors hover:bg-orange-400"
        >
          {t.orders.resetFilters}
        </button>
      )}
    </motion.div>
  );
}
