'use client';

import { SearchX } from 'lucide-react';
import { motion } from 'motion/react';

export function EmptyState({ onReset }: { onReset?: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-3 py-14 text-center"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-500/10 text-orange-500">
        <SearchX size={22} />
      </span>
      <p className="font-display font-bold">Nothing matches these filters</p>
      <p className="max-w-xs text-sm text-zinc-500 dark:text-zinc-400">
        Try a wider date range or clear the category and status filters.
      </p>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="mt-1 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-orange-500/30 transition-colors hover:bg-orange-400"
        >
          Reset filters
        </button>
      )}
    </motion.div>
  );
}
