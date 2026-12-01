'use client';

import { motion } from 'motion/react';
import { CATEGORIES, STATUSES, RANGES, Category, OrderStatus } from '@/lib/data';
import { useI18n } from '@/lib/i18n';
import { useFilters } from './FilterContext';

const selectClass =
  'h-9 rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-700 outline-none transition-colors focus:border-orange-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300';

export function Filters() {
  const { range, category, status, setRange, setCategory, setStatus } = useFilters();
  const { t } = useI18n();

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="flex rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900">
        {RANGES.map((r) => {
          const active = range === r.key;
          return (
            <button
              key={r.key}
              type="button"
              onClick={() => setRange(r.key)}
              className={`relative rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'text-white'
                  : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="filter-range-pill"
                  className="absolute inset-0 rounded-lg bg-orange-500 shadow-sm shadow-orange-500/30"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
              <span className="relative">{t.filters.ranges[r.key]}</span>
            </button>
          );
        })}
      </div>

      <select
        aria-label={t.filters.filterByCategory}
        value={category}
        onChange={(e) => setCategory(e.target.value as Category | 'All')}
        className={selectClass}
      >
        <option value="All">{t.filters.allCategories}</option>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {t.categories[c]}
          </option>
        ))}
      </select>

      <select
        aria-label={t.filters.filterByStatus}
        value={status}
        onChange={(e) => setStatus(e.target.value as OrderStatus | 'All')}
        className={selectClass}
      >
        <option value="All">{t.filters.allStatuses}</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {t.statuses[s]}
          </option>
        ))}
      </select>
    </div>
  );
}
