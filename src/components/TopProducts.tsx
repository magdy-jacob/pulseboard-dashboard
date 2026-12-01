'use client';

import { motion } from 'motion/react';
import { fmtCurrency, fmtNumber } from '@/lib/data';
import type { ProductTotal } from '@/lib/analytics';
import { useI18n } from '@/lib/i18n';

export function TopProducts({ items }: { items: ProductTotal[] }) {
  const { t, locale } = useI18n();
  const max = Math.max(...items.map((i) => i.revenue), 1);

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.56, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="peak-surface relative rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-orange-500/40 to-transparent"
      />
      <h2 className="font-display mb-4 text-base font-bold">{t.dashboard.topProducts}</h2>
      <ul className="flex flex-col gap-4">
        {items.map((p, i) => (
          <li key={p.product}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-medium text-zinc-800 dark:text-zinc-200">
                <span className="me-2 font-display font-bold text-orange-500">{fmtNumber(i + 1, locale)}</span>
                {p.product}
              </span>
              <span className="font-display font-bold">{fmtCurrency(p.revenue, locale)}</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(p.revenue / max) * 100}%` }}
                transition={{ delay: 0.65 + i * 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-orange-600 to-orange-400"
              />
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              {t.categories[p.category]} · {fmtNumber(p.units, locale)} {t.dashboard.units}
            </p>
          </li>
        ))}
      </ul>
    </motion.section>
  );
}
