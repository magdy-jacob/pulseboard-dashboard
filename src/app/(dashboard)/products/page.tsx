"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Package,
  Search,
  Sparkles,
} from "lucide-react";
import { fmtCurrency, fmtNumber, fmtPercent } from "@/lib/data";
import {
  computeProductOpportunities,
  computeProductPerformance,
  filterOrders,
  getPeriodBounds,
  previousPeriodOrders,
  revenueByCategory,
} from "@/lib/analytics";
import type { ProductPerformance } from "@/lib/types";
import { useI18n } from "@/lib/i18n";
import { useWorkspace } from "@/components/WorkspaceContext";
import { useFilters } from "@/components/FilterContext";
import { Filters } from "@/components/Filters";
import { CategoryChart } from "@/components/CategoryChart";

type ProdSort = "revenue" | "units" | "profit" | "margin" | "stock";

const STOCK_BADGE: Record<ProductPerformance["stockStatus"], string> = {
  Healthy: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  "Low Stock": "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  Critical: "bg-red-500/10 text-red-600 dark:text-red-400",
  Overstocked: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
};

function ProdSortHeader({
  label,
  k,
  activeKey,
  dir,
  onToggle,
}: {
  label: string;
  k: ProdSort;
  activeKey: ProdSort;
  dir: "asc" | "desc";
  onToggle: (k: ProdSort) => void;
}) {
  const active = activeKey === k;
  return (
    <button
      type="button"
      onClick={() => onToggle(k)}
      className={`inline-flex items-center gap-1 font-semibold transition-colors ${
        active
          ? "text-orange-500"
          : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
      }`}
    >
      {label}
      {active &&
        (dir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
    </button>
  );
}

function ProductsInner() {
  const { t, locale } = useI18n();
  const filters = useFilters();
  const { orders, productsCatalog } = useWorkspace();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [sortKey, setSortKey] = useState<ProdSort>("revenue");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const currentOrders = useMemo(
    () => filterOrders(orders, filters),
    [orders, filters],
  );
  const prevOrders = useMemo(
    () => previousPeriodOrders(orders, filters),
    [orders, filters],
  );
  const bounds = useMemo(() => getPeriodBounds(filters), [filters]);

  const products = useMemo(
    () => computeProductPerformance(currentOrders, prevOrders, bounds.days, productsCatalog),
    [currentOrders, prevOrders, bounds.days, productsCatalog],
  );
  const opportunities = useMemo(
    () => computeProductOpportunities(products, locale),
    [products, locale],
  );
  const categoryData = useMemo(
    () => revenueByCategory(currentOrders),
    [currentOrders],
  );

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (filters.category !== "All" && p.category !== filters.category)
        return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
      );
    });
    list.sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortKey === "revenue") return (a.revenue - b.revenue) * dir;
      if (sortKey === "units") return (a.unitsSold - b.unitsSold) * dir;
      if (sortKey === "profit") return (a.profit - b.profit) * dir;
      if (sortKey === "margin") return (a.profitMargin - b.profitMargin) * dir;
      return (a.stockQuantity - b.stockQuantity) * dir;
    });
    return list;
  }, [products, filters.category, query, sortKey, sortDir]);

  const totalUnits = products.reduce((s, p) => s + p.unitsSold, 0);
  const totalRev = products.reduce((s, p) => s + p.revenue, 0);
  const bestSeller = products[0];
  const lowStockCount = products.filter(
    (p) => p.stockStatus === "Low Stock" || p.stockStatus === "Critical",
  ).length;
  const avgMargin = products.length
    ? products.reduce((s, p) => s + p.profitMargin, 0) / products.length
    : 0;

  const bestGroup = products.slice(0, 4);
  const worstGroup = products
    .slice()
    .sort((a, b) => a.revenue - b.revenue)
    .slice(0, 4);

  function toggleSort(k: ProdSort) {
    if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(k);
      setSortDir("desc");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/25 bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-500">
          <Package size={12} />
          {t.productsPage.eyebrow}
        </span>
        <h1 className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          {t.productsPage.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-500 dark:text-zinc-400">
          {t.productsPage.subtitle}
        </p>
      </motion.div>

      <Filters hideStatus />

      {/* 6 Product KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="peak-surface rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {t.productsPage.kpis.totalProducts}
          </p>
          <p className="font-display mt-2 text-2xl font-bold">
            {fmtNumber(products.length, locale)}
          </p>
        </div>
        <div className="peak-surface rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {t.productsPage.kpis.unitsSold}
          </p>
          <p className="font-display mt-2 text-2xl font-bold">
            {fmtNumber(totalUnits, locale)}
          </p>
        </div>
        <div className="peak-surface rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {t.productsPage.kpis.productRevenue}
          </p>
          <p className="font-display mt-2 text-2xl font-bold text-orange-500">
            {fmtCurrency(totalRev, locale)}
          </p>
        </div>
        <div className="peak-surface rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {t.productsPage.kpis.bestSeller}
          </p>
          <p className="font-display mt-2 truncate text-sm font-bold">
            {bestSeller?.name ?? "—"}
          </p>
        </div>
        <div className="peak-surface rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {t.productsPage.kpis.lowStock}
          </p>
          <p className="font-display mt-2 text-2xl font-bold text-red-500">
            {fmtNumber(lowStockCount, locale)}
          </p>
        </div>
        <div className="peak-surface rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {t.productsPage.kpis.avgMargin}
          </p>
          <p className="font-display mt-2 text-2xl font-bold text-emerald-500">
            {fmtPercent(avgMargin, locale, 1)}
          </p>
        </div>
      </div>

      {/* Category Analytics + Best vs Worst Performers */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-5">
          <CategoryChart data={categoryData} />
        </div>

        <section className="peak-surface rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 xl:col-span-7">
          <h2 className="font-display mb-4 text-base font-bold">
            {t.productsPage.bestVsWorst}
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-500">
                {t.productsPage.bestGroup}
              </p>
              <div className="flex flex-col gap-2">
                {bestGroup.map((p) => (
                  <div
                    key={p.sku}
                    className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50/70 px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950/60"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{p.name}</p>
                      <p className="text-[11px] text-zinc-400">
                        {t.productsPage.velocities[p.velocity]} ·{" "}
                        {fmtNumber(p.unitsSold, locale)} {t.dashboard.units}
                      </p>
                    </div>
                    <span className="font-display font-bold text-orange-500">
                      {fmtCurrency(p.revenue, locale)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-500">
                {t.productsPage.worstGroup}
              </p>
              <div className="flex flex-col gap-2">
                {worstGroup.map((p) => (
                  <div
                    key={p.sku}
                    className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50/70 px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950/60"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{p.name}</p>
                      <p className="text-[11px] text-zinc-400">
                        {t.productsPage.velocities[p.velocity]} ·{" "}
                        {fmtNumber(p.unitsSold, locale)} {t.dashboard.units}
                      </p>
                    </div>
                    <span className="font-display font-bold">
                      {fmtCurrency(p.revenue, locale)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Product Opportunity Finder */}
      {opportunities.length > 0 && (
        <section className="peak-surface rounded-3xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles size={16} className="text-orange-500" />
            <h2 className="font-display text-base font-bold">
              {t.productsPage.opportunitiesTitle}
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {opportunities.slice(0, 6).map((opp) => (
              <div
                key={opp.id}
                className="rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-orange-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-orange-500">
                    {t.productsPage.opportunityTypes[opp.type]}
                  </span>
                  <span className="font-display text-xs font-bold">
                    {opp.metricValue}
                  </span>
                </div>
                <p className="mt-2.5 text-sm font-bold">{opp.productName}</p>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {opp.supportingDetail}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Product Ledger Table */}
      <section className="peak-surface rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 p-4 dark:border-zinc-800">
          <h2 className="font-display text-base font-bold">
            {t.productsPage.tableTitle}
          </h2>
          <div className="relative">
            <Search
              size={15}
              className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-zinc-400"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.productsPage.searchPlaceholder}
              className="h-9 w-64 max-w-full rounded-xl border border-zinc-200 bg-transparent pe-3 ps-9 text-sm outline-none focus:border-orange-500 dark:border-zinc-800"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-start text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-xs uppercase tracking-wide dark:border-zinc-800">
                <th className="px-4 py-3 text-start text-zinc-500 dark:text-zinc-400">
                  {t.productsPage.columns.product}
                </th>
                <th className="px-4 py-3 text-start">
                  <ProdSortHeader
                    label={t.productsPage.columns.units}
                    k="units"
                    activeKey={sortKey}
                    dir={sortDir}
                    onToggle={toggleSort}
                  />
                </th>
                <th className="px-4 py-3 text-start">
                  <ProdSortHeader
                    label={t.productsPage.columns.revenue}
                    k="revenue"
                    activeKey={sortKey}
                    dir={sortDir}
                    onToggle={toggleSort}
                  />
                </th>
                <th className="px-4 py-3 text-start text-zinc-500 dark:text-zinc-400">
                  {t.productsPage.columns.cost}
                </th>
                <th className="px-4 py-3 text-start">
                  <ProdSortHeader
                    label={t.productsPage.columns.profit}
                    k="profit"
                    activeKey={sortKey}
                    dir={sortDir}
                    onToggle={toggleSort}
                  />
                </th>
                <th className="px-4 py-3 text-start">
                  <ProdSortHeader
                    label={t.productsPage.columns.margin}
                    k="margin"
                    activeKey={sortKey}
                    dir={sortDir}
                    onToggle={toggleSort}
                  />
                </th>
                <th className="px-4 py-3 text-start">
                  <ProdSortHeader
                    label={t.productsPage.columns.stock}
                    k="stock"
                    activeKey={sortKey}
                    dir={sortDir}
                    onToggle={toggleSort}
                  />
                </th>
                <th className="px-4 py-3 text-start text-zinc-500 dark:text-zinc-400">
                  {t.productsPage.columns.runway}
                </th>
                <th className="px-4 py-3 text-end text-zinc-500 dark:text-zinc-400">
                  {t.productsPage.columns.status}
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((p) => (
                <tr
                  key={p.sku}
                  className="border-b border-zinc-100 last:border-0 hover:bg-orange-500/[0.04] dark:border-zinc-800/60"
                >
                  <td className="px-4 py-3">
                    <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {p.name}
                    </p>
                    <p className="text-xs text-zinc-400">
                      {p.sku} · {t.categories[p.category]}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    {fmtNumber(p.unitsSold, locale)}
                  </td>
                  <td className="px-4 py-3 font-display font-bold text-orange-500">
                    {fmtCurrency(p.revenue, locale)}
                  </td>
                  <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400">
                    {fmtCurrency(p.totalCost, locale)}
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    {fmtCurrency(p.profit, locale)}
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    {fmtPercent(p.profitMargin, locale, 1)}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">
                    {fmtNumber(p.stockQuantity, locale)}
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-500 dark:text-zinc-400">
                    {p.daysUntilStockout !== null
                      ? t.productsPage.daysLeft.replace(
                          "{n}",
                          fmtNumber(p.daysUntilStockout, locale),
                        )
                      : t.productsPage.noRunway}
                  </td>
                  <td className="px-4 py-3 text-end">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STOCK_BADGE[p.stockStatus]}`}
                    >
                      {t.productsPage.stockStatuses[p.stockStatus]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 animate-pulse rounded-3xl bg-zinc-200 dark:bg-zinc-800" />
      }
    >
      <ProductsInner />
    </Suspense>
  );
}
