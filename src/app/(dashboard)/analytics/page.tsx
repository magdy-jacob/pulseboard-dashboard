"use client";

import { useMemo } from "react";
import { motion } from "motion/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { GitCompare, Info, TrendingDown, TrendingUp } from "lucide-react";
import { fmtCurrency, fmtNumber, fmtPercent } from "@/lib/data";
import {
  computeWhatChanged,
  filterOrders,
  previousPeriodOrders,
} from "@/lib/analytics";
import type { PeriodComparisonMetric } from "@/lib/types";
import { useI18n } from "@/lib/i18n";
import { useWorkspace } from "@/components/WorkspaceContext";
import { useFilters } from "@/components/FilterContext";
import { Filters } from "@/components/Filters";

export default function AnalyticsWhatChangedPage() {
  const { t, locale } = useI18n();
  const filters = useFilters();
  const { orders } = useWorkspace();

  const currentOrders = useMemo(
    () => filterOrders(orders, filters),
    [orders, filters],
  );
  const prevOrders = useMemo(
    () => previousPeriodOrders(orders, filters),
    [orders, filters],
  );

  const summary = useMemo(
    () => computeWhatChanged(currentOrders, prevOrders, filters, orders),
    [currentOrders, prevOrders, filters, orders],
  );

  function fmtMetricVal(val: number, format: PeriodComparisonMetric["format"]) {
    if (format === "currency") return fmtCurrency(val, locale);
    if (format === "percent") return fmtPercent(val, locale, 1);
    return fmtNumber(val, locale);
  }

  const categoryChartData = summary.categoryContributions.map((c) => ({
    name: t.categories[c.category],
    previous: c.previous,
    current: c.current,
    diff: c.diff,
  }));

  const waterfallData = summary.waterfallSteps.map((s) => ({
    name:
      s.name === "Previous"
        ? t.analyticsPage.previousPeriod
        : s.name === "Current"
          ? t.analyticsPage.currentPeriod
          : (t.categories[s.name as keyof typeof t.categories] ?? s.name),
    value: s.value,
    isTotal: s.isTotal,
  }));

  return (
    <div className="flex flex-col gap-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/25 bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-500">
          <GitCompare size={12} />
          {t.analyticsPage.eyebrow}
        </span>
        <h1 className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          {t.analyticsPage.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-500 dark:text-zinc-400">
          {t.analyticsPage.subtitle}
        </p>
      </motion.div>

      <Filters />

      {/* Automated Change Detection Highlights */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="peak-surface rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-semibold text-emerald-500">
            {t.analyticsPage.highlights.largestPos}
          </p>
          <p className="font-display mt-2 text-lg font-bold">
            {summary.largestPositive
              ? t.kpis[summary.largestPositive.key]
              : t.analyticsPage.highlights.none}
          </p>
          {summary.largestPositive?.pctDiff !== null &&
            summary.largestPositive && (
              <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <TrendingUp size={13} />
                {summary.largestPositive.pctDiff > 0 ? "+" : ""}
                {summary.largestPositive.pctDiff.toFixed(1)}%
              </p>
            )}
        </div>

        <div className="peak-surface rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-semibold text-red-500">
            {t.analyticsPage.highlights.largestNeg}
          </p>
          <p className="font-display mt-2 text-lg font-bold">
            {summary.largestNegative
              ? t.kpis[summary.largestNegative.key]
              : t.analyticsPage.highlights.none}
          </p>
          {summary.largestNegative?.pctDiff !== null &&
            summary.largestNegative && (
              <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400">
                <TrendingDown size={13} />
                {summary.largestNegative.pctDiff > 0 ? "+" : ""}
                {summary.largestNegative.pctDiff.toFixed(1)}%
              </p>
            )}
        </div>

        <div className="peak-surface rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-semibold text-orange-500">
            {t.analyticsPage.highlights.fastestProd}
          </p>
          <p className="font-display mt-2 truncate text-lg font-bold">
            {summary.fastestGrowingProduct?.name ??
              t.analyticsPage.highlights.none}
          </p>
          {summary.fastestGrowingProduct && (
            <p className="mt-1 text-xs font-semibold text-emerald-500">
              +{summary.fastestGrowingProduct.pct}% (
              {fmtCurrency(summary.fastestGrowingProduct.currentRev, locale)})
            </p>
          )}
        </div>

        <div className="peak-surface rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-semibold text-amber-500">
            {t.analyticsPage.highlights.decliningCat}
          </p>
          <p className="font-display mt-2 text-lg font-bold">
            {summary.biggestDecliningCategory
              ? t.categories[summary.biggestDecliningCategory.category]
              : t.analyticsPage.highlights.none}
          </p>
          {summary.biggestDecliningCategory && (
            <p className="mt-1 text-xs font-semibold text-red-500">
              {fmtCurrency(summary.biggestDecliningCategory.diff, locale)}
            </p>
          )}
        </div>
      </div>

      {/* 6-Metric Period Comparison Table */}
      <section className="peak-surface overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-start text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-xs uppercase tracking-wide dark:border-zinc-800">
                <th className="px-4 py-3 text-start text-zinc-500">Metric</th>
                <th className="px-4 py-3 text-start text-zinc-500">
                  {t.analyticsPage.previousPeriod}
                </th>
                <th className="px-4 py-3 text-start text-zinc-500">
                  {t.analyticsPage.currentPeriod}
                </th>
                <th className="px-4 py-3 text-start text-zinc-500">
                  {t.analyticsPage.absDiff}
                </th>
                <th className="px-4 py-3 text-end text-zinc-500">
                  {t.analyticsPage.pctDiff}
                </th>
              </tr>
            </thead>
            <tbody>
              {summary.metrics.map((m) => {
                const pos = m.invertGood ? m.absDiff < 0 : m.absDiff > 0;
                const neg = m.invertGood ? m.absDiff > 0 : m.absDiff < 0;
                return (
                  <tr
                    key={m.key}
                    className="border-b border-zinc-100 last:border-0 dark:border-zinc-800/60"
                  >
                    <td className="px-4 py-3 font-semibold">{t.kpis[m.key]}</td>
                    <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400">
                      {fmtMetricVal(m.previous, m.format)}
                    </td>
                    <td className="px-4 py-3 font-display font-bold">
                      {fmtMetricVal(m.current, m.format)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {m.absDiff > 0 ? "+" : ""}
                      {fmtMetricVal(m.absDiff, m.format)}
                    </td>
                    <td className="px-4 py-3 text-end">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          pos
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : neg
                              ? "bg-red-500/10 text-red-600 dark:text-red-400"
                              : "bg-zinc-500/10 text-zinc-500"
                        }`}
                      >
                        {m.pctDiff === null
                          ? "—"
                          : `${m.pctDiff > 0 ? "+" : ""}${m.pctDiff.toFixed(1)}${m.format === "percent" ? "pp" : "%"}`}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Waterfall Bridge & Category Comparison Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="peak-surface rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="font-display mb-4 text-base font-bold">
            {t.analyticsPage.waterfallTitle}
          </h2>
          <div className="h-64 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={waterfallData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="currentColor"
                  className="text-zinc-200 dark:text-zinc-800"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 10 }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={46}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {waterfallData.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={
                        entry.isTotal
                          ? "#f97316"
                          : entry.value >= 0
                            ? "#10b981"
                            : "#ef4444"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="peak-surface rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="font-display mb-4 text-base font-bold">
            {t.analyticsPage.categoryBreakdownTitle}
          </h2>
          <div className="h-64 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="currentColor"
                  className="text-zinc-200 dark:text-zinc-800"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 10 }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={46}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip />
                <Bar
                  dataKey="previous"
                  name={t.analyticsPage.previousPeriod}
                  fill="#71717a"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="current"
                  name={t.analyticsPage.currentPeriod}
                  fill="#f97316"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
