'use client';

import { CATEGORIES, STATUSES, RANGES, Category, OrderStatus } from '@/lib/data';
import { useFilters } from './FilterContext';

const selectClass =
  'h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-700 outline-none transition-colors focus:border-orange-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300';

export function Filters() {
  const { range, category, status, setRange, setCategory, setStatus } = useFilters();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex rounded-lg border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900">
        {RANGES.map((r) => (
          <button
            key={r.key}
            type="button"
            onClick={() => setRange(r.key)}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              range === r.key
                ? 'bg-orange-500 text-white shadow-sm shadow-orange-500/30'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>
      <select
        aria-label="Filter by category"
        value={category}
        onChange={(e) => setCategory(e.target.value as Category | 'All')}
        className={selectClass}
      >
        <option value="All">All categories</option>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <select
        aria-label="Filter by status"
        value={status}
        onChange={(e) => setStatus(e.target.value as OrderStatus | 'All')}
        className={selectClass}
      >
        <option value="All">All statuses</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
    </div>
  );
}
