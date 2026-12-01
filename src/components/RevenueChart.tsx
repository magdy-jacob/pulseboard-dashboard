'use client';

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
import { TimePoint, fmtCurrency } from '@/lib/data';
import { useI18n } from '@/lib/i18n';
import { Locale } from '@/lib/translations';

function ChartTooltip({
  active,
  payload,
  label,
  locale,
}: {
  active?: boolean;
  payload?: { value?: number }[];
  label?: string;
  locale: Locale;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
      <p className="text-xs text-zinc-500 dark:text-zinc-400">{label}</p>
      <p className="font-display font-bold text-orange-500">{fmtCurrency(payload[0].value ?? 0, locale)}</p>
    </div>
  );
}

export function RevenueChart({ data }: { data: TimePoint[] }) {
  const { t, locale } = useI18n();
  const peakPoint = data.reduce(
    (best, curr) => (curr.revenue > best.revenue ? curr : best),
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
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-base font-bold">{t.dashboard.revenueOverTime}</h2>
        <div className="flex items-center gap-2 text-xs">
          {peakPoint.revenue > 0 && (
            <span className="rounded-full bg-orange-500/10 px-2.5 py-0.5 font-semibold text-orange-500">
              {t.dashboard.peakLabel}: {fmtCurrency(peakPoint.revenue, locale)}
            </span>
          )}
          <span className="text-zinc-400">{t.dashboard.demoData}</span>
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
              tickFormatter={(v: number) => (v >= 1000 ? `$${(v / 1000).toFixed(0)}k` : `$${v}`)}
            />
            <Tooltip content={<ChartTooltip locale={locale} />} cursor={{ stroke: '#f97316', strokeOpacity: 0.3 }} />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#f97316"
              strokeWidth={2.5}
              fill="url(#revFill)"
              animationDuration={900}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.section>
  );
}
