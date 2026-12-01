'use client';

import { useMemo } from 'react';
import { motion } from 'motion/react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Info, RotateCcw, Sliders } from 'lucide-react';
import { fmtCurrency, fmtNumber, fmtPercent } from '@/lib/data';
import { filterOrders, simulateScenario } from '@/lib/analytics';
import { useI18n } from '@/lib/i18n';
import { useWorkspace } from '@/components/WorkspaceContext';
import { useFilters } from '@/components/FilterContext';
import { Filters } from '@/components/Filters';

export default function SimulatorPage() {
  const { t, locale } = useI18n();
  const filters = useFilters();
  const { orders, scenarioInputs, setScenarioInputs, resetScenarioInputs } = useWorkspace();

  const baselineOrders = useMemo(() => filterOrders(orders, filters), [orders, filters]);
  const out = useMemo(
    () => simulateScenario(baselineOrders, scenarioInputs),
    [baselineOrders, scenarioInputs],
  );

  const sliderConfigs: {
    key: keyof typeof scenarioInputs;
    label: string;
    min: number;
    max: number;
    step: number;
  }[] = [
    { key: 'orderGrowthPct', label: t.simulatorPage.inputs.orderGrowthPct, min: -40, max: 100, step: 1 },
    { key: 'aovChangePct', label: t.simulatorPage.inputs.aovChangePct, min: -30, max: 60, step: 1 },
    { key: 'cancellationRatePct', label: t.simulatorPage.inputs.cancellationRatePct, min: 0, max: 40, step: 0.5 },
    { key: 'productCostDeltaPct', label: t.simulatorPage.inputs.productCostDeltaPct, min: -30, max: 40, step: 1 },
    { key: 'sellingPriceDeltaPct', label: t.simulatorPage.inputs.sellingPriceDeltaPct, min: -25, max: 40, step: 1 },
    { key: 'marketingSpend', label: t.simulatorPage.inputs.marketingSpend, min: 0, max: 15000, step: 250 },
  ];

  const chartData = [
    {
      name: t.simulatorPage.metrics.revenue,
      baseline: out.baselineRevenue,
      simulated: out.projectedRevenue,
    },
    {
      name: t.simulatorPage.metrics.cost,
      baseline: out.baselineCost,
      simulated: out.projectedCost,
    },
    {
      name: t.simulatorPage.metrics.grossProfit,
      baseline: out.baselineGrossProfit,
      simulated: out.projectedGrossProfit,
    },
    {
      name: t.simulatorPage.metrics.netProfit,
      baseline: out.baselineGrossProfit,
      simulated: out.projectedNetProfit,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/25 bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-500">
            <Sliders size={12} />
            {t.simulatorPage.eyebrow}
          </span>
          <h1 className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            {t.simulatorPage.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-500 dark:text-zinc-400">
            {t.simulatorPage.subtitle}
          </p>
        </motion.div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
            {t.simulatorPage.hypotheticalBadge}
          </span>
          <button
            type="button"
            onClick={resetScenarioInputs}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 text-xs font-semibold hover:border-orange-500 hover:text-orange-500 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <RotateCcw size={13} />
            {t.simulatorPage.resetBtn}
          </button>
        </div>
      </div>

      <Filters />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Input Sliders */}
        <section className="peak-surface rounded-3xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-5">
          <h2 className="font-display mb-4 text-base font-bold">{t.simulatorPage.inputsTitle}</h2>
          <div className="flex flex-col gap-4">
            {sliderConfigs.map((cfg) => (
              <div key={cfg.key} className="rounded-2xl border border-zinc-100 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/70">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <label htmlFor={`sim-${cfg.key}`} className="font-semibold text-zinc-700 dark:text-zinc-200">
                    {cfg.label}
                  </label>
                  <input
                    id={`sim-${cfg.key}`}
                    type="number"
                    min={cfg.min}
                    max={cfg.max}
                    step={cfg.step}
                    value={scenarioInputs[cfg.key]}
                    onChange={(e) =>
                      setScenarioInputs({ ...scenarioInputs, [cfg.key]: Number(e.target.value) || 0 })
                    }
                    className="w-20 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-end font-mono text-xs font-bold text-orange-500 dark:border-zinc-800 dark:bg-zinc-900"
                  />
                </div>
                <input
                  type="range"
                  min={cfg.min}
                  max={cfg.max}
                  step={cfg.step}
                  value={scenarioInputs[cfg.key]}
                  onChange={(e) =>
                    setScenarioInputs({ ...scenarioInputs, [cfg.key]: Number(e.target.value) })
                  }
                  className="mt-2.5 w-full accent-orange-500"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Outputs & Visual Comparison */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          <section className="peak-surface rounded-3xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="font-display mb-4 text-base font-bold">{t.simulatorPage.outputsTitle}</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                <p className="text-xs text-zinc-500">{t.simulatorPage.metrics.revenue}</p>
                <p className="font-display mt-1 text-xl font-bold text-orange-500">
                  {fmtCurrency(out.projectedRevenue, locale)}
                </p>
                <p className="mt-1 text-[11px] text-zinc-400">
                  {t.simulatorPage.baselineLabel}: {fmtCurrency(out.baselineRevenue, locale)} ({out.revenueDiffPct >= 0 ? '+' : ''}
                  {out.revenueDiffPct}%)
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                <p className="text-xs text-zinc-500">{t.simulatorPage.metrics.orders}</p>
                <p className="font-display mt-1 text-xl font-bold">{fmtNumber(out.projectedOrders, locale)}</p>
                <p className="mt-1 text-[11px] text-zinc-400">
                  {t.simulatorPage.baselineLabel}: {fmtNumber(out.baselineOrders, locale)}
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                <p className="text-xs text-zinc-500">{t.simulatorPage.metrics.cost}</p>
                <p className="font-display mt-1 text-xl font-bold">{fmtCurrency(out.projectedCost, locale)}</p>
                <p className="mt-1 text-[11px] text-zinc-400">
                  {t.simulatorPage.baselineLabel}: {fmtCurrency(out.baselineCost, locale)}
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                <p className="text-xs text-zinc-500">{t.simulatorPage.metrics.grossProfit}</p>
                <p className="font-display mt-1 text-xl font-bold text-emerald-500">
                  {fmtCurrency(out.projectedGrossProfit, locale)}
                </p>
                <p className="mt-1 text-[11px] text-zinc-400">
                  {t.simulatorPage.baselineLabel}: {fmtCurrency(out.baselineGrossProfit, locale)} ({out.profitDiffPct >= 0 ? '+' : ''}
                  {out.profitDiffPct}%)
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                <p className="text-xs text-zinc-500">{t.simulatorPage.metrics.netProfit}</p>
                <p className={`font-display mt-1 text-xl font-bold ${out.projectedNetProfit >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                  {fmtCurrency(out.projectedNetProfit, locale)}
                </p>
                <p className="mt-1 text-[11px] text-zinc-400">
                  {t.simulatorPage.inputs.marketingSpend}: {fmtCurrency(scenarioInputs.marketingSpend, locale)}
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                <p className="text-xs text-zinc-500">{t.simulatorPage.metrics.margin}</p>
                <p className="font-display mt-1 text-xl font-bold">{fmtPercent(out.projectedMarginPct, locale, 1)}</p>
                <p className="mt-1 text-[11px] text-zinc-400">
                  {t.simulatorPage.baselineLabel}: {fmtPercent(out.baselineMarginPct, locale, 1)}
                </p>
              </div>
            </div>
          </section>

          <section className="peak-surface rounded-3xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="h-64 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-zinc-200 dark:text-zinc-800" vertical={false} />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="baseline" name={t.simulatorPage.baselineLabel} fill="#71717a" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="simulated" name={t.simulatorPage.simulatedLabel} fill="#f97316" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <p className="flex items-start gap-2 rounded-2xl border border-zinc-200 bg-white p-4 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            <Info size={15} className="mt-0.5 shrink-0 text-orange-500" />
            <span>{t.simulatorPage.revenueNote}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
