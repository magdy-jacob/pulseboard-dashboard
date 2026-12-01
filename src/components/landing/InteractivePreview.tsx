'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Kanban, ReceiptText, TrendingUp } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { ORDERS, fmtCurrency, fmtNumber, fmtPercent } from '@/lib/data';
import { computeKpis, filterOrders } from '@/lib/analytics';
import { DEFAULT_FILTERS } from '@/components/FilterContext';
import { AnimatedNumber } from '@/components/AnimatedNumber';

type TabKey = 'analytics' | 'workspace' | 'orders';

export function InteractivePreview() {
  const { t, locale } = useI18n();
  const [tab, setTab] = useState<TabKey>('analytics');

  const sampleOrders = filterOrders(ORDERS, DEFAULT_FILTERS);
  const kpis = computeKpis(sampleOrders, [], DEFAULT_FILTERS, ORDERS, locale).slice(0, 4);
  const previewRows = sampleOrders.slice(0, 4);

  const tabs: { key: TabKey; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
    { key: 'analytics', label: t.landing.previewTabs.analytics, icon: TrendingUp },
    { key: 'workspace', label: t.landing.previewTabs.workspace, icon: Kanban },
    { key: 'orders', label: t.landing.previewTabs.orders, icon: ReceiptText },
  ];

  return (
    <section id="preview" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-500">
            {t.landing.previewEyebrow}
          </p>
          <h2 className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            {t.landing.previewTitleStart}{' '}
            <span className="text-orange-500">{t.landing.previewTitleAccent}</span>
          </h2>
          <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400 sm:text-base">
            {t.landing.previewDesc}
          </p>
        </div>

        <Link
          href="/dashboard"
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-orange-500 px-5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition-all hover:bg-orange-400"
        >
          <span>{t.landing.previewCta}</span>
          <ArrowRight size={15} className="rtl:rotate-180" />
        </Link>
      </div>

      {/* macOS-style interactive preview frame */}
      <div className="peak-surface mt-8 overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-2xl shadow-zinc-950/10 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40">
        {/* Window Chrome & Tab Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 bg-zinc-50/90 px-5 py-3.5 dark:border-zinc-800 dark:bg-zinc-950/80">
          <div className="flex items-center gap-2" dir="ltr">
            <span className="h-3 w-3 rounded-full bg-red-500/75" />
            <span className="h-3 w-3 rounded-full bg-amber-500/75" />
            <span className="h-3 w-3 rounded-full bg-emerald-500/75" />
            <span className="ms-3 rounded-md bg-zinc-200/70 px-2.5 py-0.5 font-mono text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
              pulseboard.app/dashboard
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900">
            {tabs.map(({ key, label, icon: Icon }) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active ? 'text-white' : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="landing-preview-tab"
                      className="absolute inset-0 rounded-lg bg-orange-500 shadow-sm shadow-orange-500/30"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <Icon size={13} />
                  <span className="relative">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Tab Body */}
        <div className="p-6">
          <AnimatePresence mode="wait">
            {tab === 'analytics' && (
              <motion.div
                key="analytics"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
              >
                {kpis.map((kpi) => {
                  const maxVal = Math.max(...kpi.sparkline.map((s) => s.value), 1);
                  const pts = kpi.sparkline
                    .map((p, idx) => {
                      const x = (idx / Math.max(kpi.sparkline.length - 1, 1)) * 180;
                      const y = 44 - (p.value / maxVal) * 34;
                      return `${x.toFixed(1)},${y.toFixed(1)}`;
                    })
                    .join(' ');
                  return (
                    <div
                      key={kpi.label}
                      className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/70"
                    >
                      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        {t.kpis[kpi.label]}
                      </p>
                      <p className="font-display mt-2 text-2xl font-bold">
                        <AnimatedNumber
                          value={kpi.value}
                          format={(n) =>
                            kpi.format === 'currency'
                              ? fmtCurrency(n, locale)
                              : kpi.format === 'percent'
                                ? fmtPercent(n, locale, 1)
                                : fmtNumber(n, locale)
                          }
                        />
                      </p>
                      <div className="mt-3" dir="ltr">
                        <svg viewBox="0 0 180 48" className="h-12 w-full overflow-visible">
                          <polyline
                            fill="none"
                            stroke="#f97316"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points={pts}
                          />
                        </svg>
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            )}

            {tab === 'workspace' && (
              <motion.div
                key="workspace"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-1 gap-4 md:grid-cols-3"
              >
                {(['Processing', 'Shipped', 'Delivered'] as const).map((status) => {
                  const colOrders = sampleOrders.filter((o) => o.status === status).slice(0, 3);
                  return (
                    <div
                      key={status}
                      className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/70"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
                          {t.statuses[status]}
                        </span>
                        <span className="rounded-full bg-orange-500/10 px-2 py-0.5 text-[11px] font-semibold text-orange-500">
                          {sampleOrders.filter((o) => o.status === status).length}
                        </span>
                      </div>
                      <div className="flex flex-col gap-2">
                        {colOrders.map((ord) => (
                          <div
                            key={ord.id}
                            className="rounded-xl border border-zinc-200 bg-white p-3 text-xs dark:border-zinc-800 dark:bg-zinc-900"
                          >
                            <div className="flex items-center justify-between font-semibold">
                              <span>{ord.customer}</span>
                              <span className="text-orange-500">{fmtCurrency(ord.amount, locale)}</span>
                            </div>
                            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">{ord.product}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            )}

            {tab === 'orders' && (
              <motion.div
                key="orders"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800"
              >
                <div className="divide-y divide-zinc-100 bg-zinc-50/50 dark:divide-zinc-800/70 dark:bg-zinc-950/60">
                  {previewRows.map((ord) => (
                    <Link
                      key={ord.id}
                      href={`/orders/${ord.id}`}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm transition-colors hover:bg-orange-500/[0.05]"
                    >
                      <div className="flex items-center gap-3">
                        <CheckCircle2 size={15} className="text-orange-500" />
                        <div>
                          <p className="font-semibold">{ord.customer}</p>
                          <p className="text-xs text-zinc-400">
                            {ord.id} · {ord.product}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="rounded-full bg-orange-500/10 px-2.5 py-0.5 text-xs font-semibold text-orange-500">
                          {t.statuses[ord.status]}
                        </span>
                        <span className="font-display font-bold">{fmtCurrency(ord.amount, locale)}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
