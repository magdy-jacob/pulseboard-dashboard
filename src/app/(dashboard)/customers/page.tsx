'use client';

import { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import { fmtCountry, fmtCurrency, fmtDate, fmtNumber, fmtPercent } from '@/lib/data';
import { computeCustomerProfiles, computeRfmSummaries } from '@/lib/analytics';
import type { CustomerProfile, RfmSegmentKey } from '@/lib/types';
import { useI18n } from '@/lib/i18n';
import { useWorkspace } from '@/components/WorkspaceContext';

type CustSort = 'spent' | 'orders' | 'recency' | 'name';

const STATUS_BADGE: Record<CustomerProfile['status'], string> = {
  Active: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  'At Risk': 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  Inactive: 'bg-zinc-500/10 text-zinc-500 dark:text-zinc-400',
};

function SortHeader({
  label,
  k,
  activeKey,
  dir,
  onToggle,
}: {
  label: string;
  k: CustSort;
  activeKey: CustSort;
  dir: 'asc' | 'desc';
  onToggle: (k: CustSort) => void;
}) {
  const active = activeKey === k;
  return (
    <button
      type="button"
      onClick={() => onToggle(k)}
      className={`inline-flex items-center gap-1 font-semibold transition-colors ${
        active ? 'text-orange-500' : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
      }`}
    >
      {label}
      {active && (dir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
    </button>
  );
}

function CustomerDetailDrawer({
  customer,
  onClose,
}: {
  customer: CustomerProfile | null;
  onClose: () => void;
}) {
  const { t, locale, isRtl } = useI18n();

  return (
    <AnimatePresence>
      {customer && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: isRtl ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? '-100%' : '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative z-10 flex h-full w-full max-w-lg flex-col gap-5 overflow-y-auto border-s border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950"
          >
            <div className="flex items-start justify-between gap-3 border-b border-zinc-100 pb-4 dark:border-zinc-800">
              <div>
                <p className="text-xs font-semibold text-orange-500">{t.customersPage.drawer.title}</p>
                <h3 className="font-display mt-1 text-2xl font-bold">{customer.name}</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {customer.id} · {customer.email} · {fmtCountry(customer.country, locale)}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.customersPage.drawer.close}
                className="rounded-lg border border-zinc-200 p-2 text-zinc-500 hover:border-orange-500 hover:text-orange-500 dark:border-zinc-800"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.customersPage.columns.spent}</p>
                <p className="font-display mt-1 text-xl font-bold text-orange-500">
                  {fmtCurrency(customer.totalSpent, locale)}
                </p>
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.customersPage.drawer.aov}</p>
                <p className="font-display mt-1 text-xl font-bold">
                  {fmtCurrency(customer.avgOrderValue, locale)}
                </p>
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.customersPage.columns.orders}</p>
                <p className="font-display mt-1 text-xl font-bold">
                  {fmtNumber(customer.totalOrders, locale)}
                </p>
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.customersPage.drawer.favoriteCategory}</p>
                <p className="font-display mt-1 text-base font-bold">{t.categories[customer.favoriteCategory]}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-orange-500/25 bg-orange-500/[0.05] p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-orange-500">{t.customersPage.drawer.rfmBreakdown}</p>
                <span className="rounded-full bg-orange-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  {t.customersPage.segments[customer.segment].label}
                </span>
              </div>
              <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-300">
                {t.customersPage.segments[customer.segment].rule}
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center font-mono text-xs">
                <div className="rounded-xl bg-white p-2 dark:bg-zinc-900">
                  <span className="block text-[10px] text-zinc-400">R</span>
                  <span className="font-bold text-orange-500">{customer.rScore}/5</span>
                </div>
                <div className="rounded-xl bg-white p-2 dark:bg-zinc-900">
                  <span className="block text-[10px] text-zinc-400">F</span>
                  <span className="font-bold text-orange-500">{customer.fScore}/5</span>
                </div>
                <div className="rounded-xl bg-white p-2 dark:bg-zinc-900">
                  <span className="block text-[10px] text-zinc-400">M</span>
                  <span className="font-bold text-orange-500">{customer.mScore}/5</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-display mb-3 text-sm font-bold">{t.customersPage.drawer.timeline}</h4>
              <div className="flex flex-col gap-2">
                {customer.orders.map((ord) => (
                  <Link
                    key={ord.id}
                    href={`/orders/${ord.id}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 p-3 text-xs transition-colors hover:border-orange-500/50 dark:border-zinc-800"
                  >
                    <div>
                      <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {ord.id} · {ord.product}
                      </p>
                      <p className="mt-0.5 text-[11px] text-zinc-400">
                        {fmtDate(ord.date, locale)} · {t.statuses[ord.status]} · {t.payments[ord.paymentMethod]}
                      </p>
                    </div>
                    <span className="font-display font-bold text-orange-500">
                      {fmtCurrency(ord.amount, locale)}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

function CustomersInner() {
  const { t, locale } = useI18n();
  const { orders, customers, rfmThresholds, setRfmThresholds, resetRfmThresholds } = useWorkspace();
  const searchParams = useSearchParams();

  const [segmentFilter, setSegmentFilter] = useState<RfmSegmentKey | 'All'>('All');
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<CustSort>('spent');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(0);
  const [showConfig, setShowConfig] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(() => searchParams.get('select'));

  const profiles = useMemo(
    () => computeCustomerProfiles(orders, rfmThresholds, customers),
    [orders, rfmThresholds, customers],
  );
  const segmentSummaries = useMemo(() => computeRfmSummaries(profiles), [profiles]);

  const totalCustomers = profiles.length;
  const newCustomers = profiles.filter((p) => p.totalOrders === 1).length;
  const returningCustomers = profiles.filter((p) => p.totalOrders > 1).length;
  const avgLtv = totalCustomers ? profiles.reduce((s, p) => s + p.totalSpent, 0) / totalCustomers : 0;
  const avgFreq = totalCustomers ? profiles.reduce((s, p) => s + p.totalOrders, 0) / totalCustomers : 0;
  const retentionRate = totalCustomers ? (profiles.filter((p) => p.status === 'Active').length / totalCustomers) * 100 : 0;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = profiles.filter((p) => {
      if (segmentFilter !== 'All' && p.segment !== segmentFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q)
      );
    });
    list.sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      if (sortKey === 'spent') return (a.totalSpent - b.totalSpent) * dir;
      if (sortKey === 'orders') return (a.totalOrders - b.totalOrders) * dir;
      if (sortKey === 'recency') return (a.recencyDays - b.recencyDays) * dir;
      return a.name.localeCompare(b.name) * dir;
    });
    return list;
  }, [profiles, segmentFilter, query, sortKey, sortDir]);

  const pageSize = 10;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const rows = filtered.slice(safePage * pageSize, safePage * pageSize + pageSize);
  const selectedCustomer = useMemo(
    () => (selectedId ? profiles.find((p) => p.id === selectedId) ?? null : null),
    [profiles, selectedId],
  );

  function toggleSort(k: CustSort) {
    setPage(0);
    if (sortKey === k) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(k);
      setSortDir('desc');
    }
  }

  const kpiCards = [
    { label: t.customersPage.kpis.total, value: fmtNumber(totalCustomers, locale) },
    { label: t.customersPage.kpis.newCust, value: fmtNumber(newCustomers, locale) },
    { label: t.customersPage.kpis.returning, value: fmtNumber(returningCustomers, locale) },
    { label: t.customersPage.kpis.avgLtv, value: fmtCurrency(avgLtv, locale) },
    { label: t.customersPage.kpis.avgFreq, value: fmtNumber(avgFreq, locale, 1) },
    { label: t.customersPage.kpis.retention, value: fmtPercent(retentionRate, locale, 1) },
  ];

  return (
    <div className="flex flex-col gap-6">
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/25 bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-500">
          <Users size={12} />
          {t.customersPage.eyebrow}
        </span>
        <h1 className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          {t.customersPage.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-500 dark:text-zinc-400">
          {t.customersPage.subtitle}
        </p>
      </motion.div>

      {/* Customer Overview KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {kpiCards.map((c) => (
          <div
            key={c.label}
            className="peak-surface rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
          >
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{c.label}</p>
            <p className="font-display mt-2 text-2xl font-bold text-zinc-900 dark:text-zinc-50">{c.value}</p>
          </div>
        ))}
      </div>

      {/* RFM Cohort Distribution & Configurable Thresholds */}
      <section className="peak-surface rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold">{t.customersPage.rfmTitle}</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.customersPage.rfmSubtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {segmentFilter !== 'All' && (
              <button
                type="button"
                onClick={() => {
                  setSegmentFilter('All');
                  setPage(0);
                }}
                className="rounded-xl border border-orange-500/40 bg-orange-500/10 px-3 py-1.5 text-xs font-semibold text-orange-500"
              >
                {t.customersPage.allSegments}
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowConfig((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition-colors hover:border-orange-500/50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
            >
              <SlidersHorizontal size={13} className="text-orange-500" />
              {t.customersPage.configureBtn}
            </button>
          </div>
        </div>

        {showConfig && (
          <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-orange-500/25 bg-orange-500/[0.04] p-4 sm:grid-cols-2 lg:grid-cols-5">
            <label className="text-xs">
              <span className="block text-zinc-500 dark:text-zinc-400">{t.customersPage.thresholdsInfo.recentHot}</span>
              <input
                type="number"
                min={7}
                max={90}
                value={rfmThresholds.recentDaysHot}
                onChange={(e) => setRfmThresholds({ ...rfmThresholds, recentDaysHot: Number(e.target.value) || 30 })}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm dark:border-zinc-800 dark:bg-zinc-950"
              />
            </label>
            <label className="text-xs">
              <span className="block text-zinc-500 dark:text-zinc-400">{t.customersPage.thresholdsInfo.recentWarm}</span>
              <input
                type="number"
                min={14}
                max={180}
                value={rfmThresholds.recentDaysWarm}
                onChange={(e) => setRfmThresholds({ ...rfmThresholds, recentDaysWarm: Number(e.target.value) || 75 })}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm dark:border-zinc-800 dark:bg-zinc-950"
              />
            </label>
            <label className="text-xs">
              <span className="block text-zinc-500 dark:text-zinc-400">{t.customersPage.thresholdsInfo.freqHigh}</span>
              <input
                type="number"
                min={2}
                max={12}
                value={rfmThresholds.freqHigh}
                onChange={(e) => setRfmThresholds({ ...rfmThresholds, freqHigh: Number(e.target.value) || 4 })}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm dark:border-zinc-800 dark:bg-zinc-950"
              />
            </label>
            <label className="text-xs">
              <span className="block text-zinc-500 dark:text-zinc-400">{t.customersPage.thresholdsInfo.monetaryHigh}</span>
              <input
                type="number"
                min={100}
                max={5000}
                step={50}
                value={rfmThresholds.monetaryHigh}
                onChange={(e) => setRfmThresholds({ ...rfmThresholds, monetaryHigh: Number(e.target.value) || 450 })}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm dark:border-zinc-800 dark:bg-zinc-950"
              />
            </label>
            <div className="flex items-end">
              <button
                type="button"
                onClick={resetRfmThresholds}
                className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-semibold hover:border-orange-500 hover:text-orange-500 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <RotateCcw size={13} />
                {t.customersPage.resetThresholds}
              </button>
            </div>
          </div>
        )}

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {segmentSummaries.map((seg) => {
            const active = segmentFilter === seg.segment;
            const meta = t.customersPage.segments[seg.segment];
            return (
              <button
                key={seg.segment}
                type="button"
                onClick={() => {
                  setSegmentFilter(active ? 'All' : seg.segment);
                  setPage(0);
                }}
                className={`rounded-2xl border p-4 text-start transition-all ${
                  active
                    ? 'border-orange-500 bg-orange-500/[0.08] shadow-sm'
                    : 'border-zinc-200/80 bg-zinc-50/70 hover:border-orange-500/40 dark:border-zinc-800 dark:bg-zinc-950/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold">{meta.label}</span>
                  <span className="rounded-full bg-orange-500/10 px-2 py-0.5 text-xs font-bold text-orange-500">
                    {fmtNumber(seg.count, locale)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">{meta.rule}</p>
                <div className="mt-3 flex items-center justify-between border-t border-zinc-200/70 pt-2 text-xs dark:border-zinc-800">
                  <span className="font-display font-bold">{fmtCurrency(seg.revenue, locale)}</span>
                  <span className="text-zinc-400">{fmtPercent(seg.revenueShare, locale, 1)}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Customer Directory Table */}
      <section className="peak-surface rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 p-4 dark:border-zinc-800">
          <h2 className="font-display text-base font-bold">{t.customersPage.tableTitle}</h2>
          <div className="relative">
            <Search size={15} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
              placeholder={t.customersPage.searchPlaceholder}
              className="h-9 w-64 max-w-full rounded-xl border border-zinc-200 bg-transparent pe-3 ps-9 text-sm outline-none focus:border-orange-500 dark:border-zinc-800"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-start text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-xs uppercase tracking-wide dark:border-zinc-800">
                <th className="px-4 py-3 text-start">
                  <SortHeader label={t.customersPage.columns.customer} k="name" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} />
                </th>
                <th className="px-4 py-3 text-start">
                  <SortHeader label={t.customersPage.columns.orders} k="orders" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} />
                </th>
                <th className="px-4 py-3 text-start">
                  <SortHeader label={t.customersPage.columns.spent} k="spent" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} />
                </th>
                <th className="px-4 py-3 text-start">
                  <SortHeader label={t.customersPage.columns.lastPurchase} k="recency" activeKey={sortKey} dir={sortDir} onToggle={toggleSort} />
                </th>
                <th className="px-4 py-3 text-start text-zinc-500 dark:text-zinc-400">{t.customersPage.columns.rfmScore}</th>
                <th className="px-4 py-3 text-start text-zinc-500 dark:text-zinc-400">{t.customersPage.columns.segment}</th>
                <th className="px-4 py-3 text-end text-zinc-500 dark:text-zinc-400">{t.customersPage.columns.status}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => setSelectedId(c.id)}
                  className="cursor-pointer border-b border-zinc-100 transition-colors last:border-0 hover:bg-orange-500/[0.04] dark:border-zinc-800/60"
                >
                  <td className="px-4 py-3">
                    <p className="font-semibold text-zinc-900 dark:text-zinc-100">{c.name}</p>
                    <p className="text-xs text-zinc-400">
                      {c.id} · {c.email}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-semibold">{fmtNumber(c.totalOrders, locale)}</td>
                  <td className="px-4 py-3 font-display font-bold text-orange-500">
                    {fmtCurrency(c.totalSpent, locale)}
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-500 dark:text-zinc-400">
                    {c.lastPurchase ? fmtDate(c.lastPurchase, locale) : '—'} ({fmtNumber(c.recencyDays, locale)}
                    {t.customersPage.daysAgo})
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold">
                    {c.rScore}·{c.fScore}·{c.mScore}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">
                    {t.customersPage.segments[c.segment].label}
                  </td>
                  <td className="px-4 py-3 text-end">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[c.status]}`}>
                      {t.customersPage.customerStatuses[c.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-zinc-200 px-4 py-3 text-xs text-zinc-400 dark:border-zinc-800">
          <span>
            {fmtNumber(filtered.length, locale)} {t.customersPage.kpis.total} · {fmtNumber(safePage + 1, locale)}/{fmtNumber(pageCount, locale)}
          </span>
          <div className="flex gap-1">
            <button
              type="button"
              disabled={safePage === 0}
              onClick={() => setPage((p) => p - 1)}
              aria-label={t.orders.prevPage}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 disabled:opacity-30 dark:border-zinc-800"
            >
              <ChevronLeft size={15} className="rtl:rotate-180" />
            </button>
            <button
              type="button"
              disabled={safePage >= pageCount - 1}
              onClick={() => setPage((p) => p + 1)}
              aria-label={t.orders.nextPage}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 disabled:opacity-30 dark:border-zinc-800"
            >
              <ChevronRight size={15} className="rtl:rotate-180" />
            </button>
          </div>
        </div>
      </section>

      <CustomerDetailDrawer customer={selectedCustomer} onClose={() => setSelectedId(null)} />
    </div>
  );
}

export default function CustomersPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-zinc-200 dark:bg-zinc-800" />}>
      <CustomersInner />
    </Suspense>
  );
}
