'use client';

import { motion } from 'motion/react';
import { Calendar } from 'lucide-react';
import { CATEGORIES, STATUSES, RANGES, Category, OrderStatus } from '@/lib/data';
import { useI18n } from '@/lib/i18n';
import { useFilters } from './FilterContext';

const selectClass =
  'h-9 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 outline-none transition-colors focus:border-orange-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 sm:text-sm';

export function Filters({ hideStatus = false }: { hideStatus?: boolean }) {
  const {
    range,
    customStart,
    customEnd,
    category,
    status,
    setRange,
    setCustomRange,
    setCategory,
    setStatus,
  } = useFilters();
  const { t } = useI18n();

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex flex-wrap rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900">
          {RANGES.map((r) => {
            const active = range === r.key;
            return (
              <button
                key={r.key}
                type="button"
                onClick={() => setRange(r.key)}
                className={`relative rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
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

        {!hideStatus && (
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
        )}
      </div>

      {range === 'custom' && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center gap-2 rounded-xl border border-orange-500/25 bg-white px-3 py-2 text-xs dark:bg-zinc-900"
        >
          <Calendar size={14} className="text-orange-500" />
          <label className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
            <span>{t.filters.from}</span>
            <input
              type="date"
              value={customStart}
              max={customEnd}
              onChange={(e) => setCustomRange(e.target.value, customEnd)}
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1 text-xs text-zinc-900 outline-none focus:border-orange-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </label>
          <label className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
            <span>{t.filters.to}</span>
            <input
              type="date"
              value={customEnd}
              min={customStart}
              onChange={(e) => setCustomRange(customStart, e.target.value)}
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1 text-xs text-zinc-900 outline-none focus:border-orange-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </label>
        </motion.div>
      )}
    </div>
  );
}
