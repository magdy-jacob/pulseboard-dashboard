'use client';

import { motion } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { fmtCurrency } from '@/lib/data';
import type { CategoryPoint } from '@/lib/analytics';
import { useI18n } from '@/lib/i18n';
import { Locale } from '@/lib/translations';

const COLORS = ['#f97316', '#fb923c', '#fdba74', '#c2410c', '#9a3412'];

function BarTooltip({
  active,
  payload,
  locale,
}: {
  active?: boolean;
  payload?: { payload?: CategoryPoint & { displayName?: string } }[];
  locale: Locale;
}) {
  if (!active || !payload?.length || !payload[0].payload) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
      <p className="text-xs text-zinc-500 dark:text-zinc-400">{p.displayName ?? p.category}</p>
      <p className="font-display font-bold text-orange-500">{fmtCurrency(p.revenue, locale)}</p>
    </div>
  );
}

export function CategoryChart({ data }: { data: CategoryPoint[] }) {
  const { t, locale } = useI18n();
  const localizedData = data.map((d) => ({
    ...d,
    displayName: t.categories[d.category],
  }));

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.38, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="peak-surface relative rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-orange-500/40 to-transparent"
      />
      <h2 className="font-display mb-4 text-base font-bold">{t.dashboard.revenueByCategory}</h2>
      <div className="h-64 w-full sm:h-72" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={localizedData} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
            <XAxis
              dataKey="displayName"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 10 }}
              className="text-zinc-400"
              interval={0}
              angle={-18}
              textAnchor="end"
              height={46}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11 }}
              className="text-zinc-400"
              tickFormatter={(v: number) => (v >= 1000 ? `$${(v / 1000).toFixed(0)}k` : `$${v}`)}
            />
            <Tooltip content={<BarTooltip locale={locale} />} cursor={{ fill: 'rgba(249,115,22,0.06)' }} />
            <Bar dataKey="revenue" radius={[6, 6, 0, 0]} animationDuration={900}>
              {localizedData.map((d, i) => (
                <Cell key={d.category} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.section>
  );
}
