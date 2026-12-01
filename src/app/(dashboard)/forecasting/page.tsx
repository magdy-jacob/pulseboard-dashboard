'use client';

import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Info, TrendingUp } from 'lucide-react';
import { fmtCurrency, fmtNumber } from '@/lib/data';
import { computeForecast } from '@/lib/analytics';
import type { ForecastHorizon } from '@/lib/types';
import { useI18n } from '@/lib/i18n';
import { useWorkspace } from '@/components/WorkspaceContext';

export default function ForecastingPage() {
  const { t, locale } = useI18n();
  const { orders } = useWorkspace();
  const [horizon, setHorizon] = useState<ForecastHorizon>(30);

  const result = useMemo(() => computeForecast(orders, horizon, locale), [orders, horizon, locale]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/25 bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-500">
            <TrendingUp size={12} />
            {t.forecastingPage.eyebrow}
          </span>
          <h1 className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            {t.forecastingPage.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-500 dark:text-zinc-400">
            {t.forecastingPage.subtitle}
          </p>
        </motion.div>

        <div className="flex rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900">
          {([7, 30, 90] as const).map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => setHorizon(h)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                horizon === h
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {t.forecastingPage.horizons[h]}
            </button>
          ))}
        </div>
      </div>

      {/* Forecast KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="peak-surface rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.forecastingPage.kpis.projectedRev}</p>
          <p className="font-display mt-2 text-2xl font-bold text-orange-500">
            {fmtCurrency(result.projectedRevenue, locale)}
          </p>
        </div>
        <div className="peak-surface rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.forecastingPage.kpis.projectedOrders}</p>
          <p className="font-display mt-2 text-2xl font-bold">{fmtNumber(result.projectedOrders, locale)}</p>
        </div>
        <div className="peak-surface rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.forecastingPage.kpis.expectedMonthly}</p>
          <p className="font-display mt-2 text-2xl font-bold">
            {fmtCurrency(result.expectedMonthlyRevenue, locale)}
          </p>
        </div>
        <div className="peak-surface rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.forecastingPage.kpis.confidenceRange}</p>
          <p className="font-display mt-2 text-sm font-bold">
            {fmtCurrency(result.confidenceLow, locale)} – {fmtCurrency(result.confidenceHigh, locale)}
          </p>
        </div>
        <div className="peak-surface rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.forecastingPage.kpis.dailyAvg}</p>
          <p className="font-display mt-2 text-2xl font-bold">
            {fmtCurrency(result.historicalAvgDaily, locale)}
          </p>
        </div>
        <div className="peak-surface rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.forecastingPage.kpis.dailySlope}</p>
          <p className="font-display mt-2 text-2xl font-bold">
            {result.dailyTrendSlope >= 0 ? '+' : ''}
            {result.dailyTrendSlope}
          </p>
        </div>
      </div>

      {/* Forecast vs Actual Chart */}
      <section className="peak-surface rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold">{t.forecastingPage.chartTitle}</h2>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-500" />
              {t.forecastingPage.actualSeries}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
              {t.forecastingPage.forecastSeries}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-orange-500/25" />
              {t.forecastingPage.confidenceBand}
            </span>
          </div>
        </div>

        <div className="h-80 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={result.points} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-zinc-200 dark:text-zinc-800" vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} minTickGap={26} />
              <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="upper"
                name={t.forecastingPage.confidenceBand}
                stroke="none"
                fill="#f97316"
                fillOpacity={0.14}
                connectNulls={false}
              />
              <Line
                type="monotone"
                dataKey="actual"
                name={t.forecastingPage.actualSeries}
                stroke="#71717a"
                strokeWidth={2}
                dot={false}
                connectNulls={false}
              />
              <Line
                type="monotone"
                dataKey="forecast"
                name={t.forecastingPage.forecastSeries}
                stroke="#f97316"
                strokeWidth={2.5}
                strokeDasharray="6 4"
                dot={false}
                connectNulls={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Transparent Methodology & Limitations */}
      <section className="rounded-3xl border border-orange-500/25 bg-orange-500/[0.04] p-5">
        <div className="flex items-center gap-2">
          <Info size={16} className="text-orange-500" />
          <h2 className="font-display text-base font-bold">{t.forecastingPage.methodologyTitle}</h2>
        </div>
        <ul className="mt-3 space-y-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
          {t.forecastingPage.methodologyPoints.map((pt) => (
            <li key={pt} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
              <span>{pt}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
