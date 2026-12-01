'use client';

import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { fmtCurrency, fmtNumber } from '@/lib/data';
import { Granularity, revenueOverTime } from '@/lib/analytics';
import type { Filters, Order } from '@/lib/types';
import { useI18n } from '@/lib/i18n';
import { Locale } from '@/lib/translations';

function ChartTooltip({
  active,
  payload,
  label,
  locale,
  metric,
}: {
  active?: boolean;
  payload?: { value?: number }[];
  label?: string;
  locale: Locale;
  metric: 'revenue' | 'orders';
}) {
  if (!active || !payload?.length) return null;
  const val = payload[0].value ?? 0;
  return (
    <div className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
      <p className="text-xs text-zinc-500 dark:text-zinc-400">{label}</p>
      <p className="font-display font-bold text-orange-500">
        {metric === 'revenue' ? fmtCurrency(val, locale) : fmtNumber(val, locale)}
      </p>
    </div>
  );
}

export function RevenueChart({ orders, filters }: { orders: Order[]; filters: Filters }) {
  const { t, locale } = useI18n();
  const [granularity, setGranularity] = useState<Granularity | 'auto'>('auto');
  const [metric, setMetric] = useState<'revenue' | 'orders'>('revenue');

  const data = useMemo(
    () => revenueOverTime(orders, filters, locale, granularity === 'auto' ? undefined : granularity),
    [orders, filters, locale, granularity],
  );

  const peakPoint = data.reduce(
    (best, curr) => (curr[metric] > best[metric] ? curr : best),
    data[0] ?? { label: '', revenue: 0, orders: 0 },
  );

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="peak-surface relative rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-orange-500/40 to-transparent"
      />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-bold">{t.dashboard.revenueOverTime}</h2>
          {peakPoint[metric] > 0 && (
            <p className="mt-0.5 text-xs text-orange-500 font-semibold">
              {t.dashboard.peakLabel}:{' '}
              {metric === 'revenue'
                ? fmtCurrency(peakPoint.revenue, locale)
                : fmtNumber(peakPoint.orders, locale)}{' '}
              ({peakPoint.label})
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 text-[11px] dark:border-zinc-800 dark:bg-zinc-950">
            {(['revenue', 'orders'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMetric(m)}
                className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                  metric === m
                    ? 'bg-orange-500 text-white'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {t.dashboard.metricToggle[m]}
              </button>
            ))}
          </div>

          <div className="flex rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 text-[11px] dark:border-zinc-800 dark:bg-zinc-950">
            {(['daily', 'weekly', 'monthly'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGranularity(g)}
                className={`rounded-md px-2 py-1 font-semibold transition-colors ${
                  granularity === g
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {t.dashboard.granularity[g]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="h-64 w-full sm:h-72" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f97316" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#f97316" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-zinc-200 dark:text-zinc-800" vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11 }}
              className="text-zinc-400"
              interval="preserveStartEnd"
              minTickGap={24}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11 }}
              className="text-zinc-400"
              tickFormatter={(v: number) =>
                metric === 'revenue' ? (v >= 1000 ? `$${(v / 1000).toFixed(0)}k` : `$${v}`) : String(v)
              }
            />
            <Tooltip
              content={<ChartTooltip locale={locale} metric={metric} />}
              cursor={{ stroke: '#f97316', strokeOpacity: 0.3 }}
            />
            <Area
              type="monotone"
              dataKey={metric}
              stroke="#f97316"
              strokeWidth={2.5}
              fill="url(#revFill)"
              animationDuration={750}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.section>
  );
}
