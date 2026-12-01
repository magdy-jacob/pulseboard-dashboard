'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowUpRight, Check, CheckCheck, EyeOff, Lightbulb, RotateCcw, X } from 'lucide-react';
import { filterOrders, generateDecisionInsights, previousPeriodOrders } from '@/lib/analytics';
import type { Insight, InsightCategory, InsightPriority, InsightState } from '@/lib/types';
import { useI18n } from '@/lib/i18n';
import { useWorkspace } from '@/components/WorkspaceContext';
import { useFilters } from '@/components/FilterContext';
import { Filters } from '@/components/Filters';
import { useToast } from '@/components/ToastProvider';

const PRIORITY_STYLE: Record<InsightPriority, string> = {
  Critical: 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400',
  High: 'border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-400',
  Medium: 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400',
  Low: 'border-zinc-400/30 bg-zinc-500/10 text-zinc-600 dark:text-zinc-300',
};

const PRIORITY_RANK: Record<InsightPriority, number> = { Critical: 4, High: 3, Medium: 2, Low: 1 };

function InsightDetailDrawer({
  insight,
  state,
  onClose,
  onUpdateState,
}: {
  insight: Insight | null;
  state: InsightState;
  onClose: () => void;
  onUpdateState: (id: string, next: InsightState) => void;
}) {
  const { t, locale, isRtl } = useI18n();

  return (
    <AnimatePresence>
      {insight && (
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
                <p className="text-xs font-semibold text-orange-500">{t.insightsPage.drawer.title}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${PRIORITY_STYLE[insight.priority]}`}>
                    {t.insightsPage.priorities[insight.priority]}
                  </span>
                  <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold dark:bg-zinc-800">
                    {t.insightsPage.categories[insight.category]}
                  </span>
                  <span className="text-xs text-zinc-400">{insight.createdAt}</span>
                </div>
                <h3 className="font-display mt-2.5 text-xl font-bold">
                  {locale === 'ar' ? insight.titleAr : insight.titleEn}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="rounded-lg border border-zinc-200 p-2 text-zinc-500 hover:border-orange-500 hover:text-orange-500 dark:border-zinc-800"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {insight.metrics.map((m) => (
                <div key={m.labelEn} className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-900">
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {locale === 'ar' ? m.labelAr : m.labelEn}
                  </p>
                  <p className="font-display mt-1 text-base font-bold text-orange-500">{m.value}</p>
                </div>
              ))}
            </div>

            <div className="space-y-3 text-sm">
              <div className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  {t.insightsPage.whyMatters}
                </p>
                <p className="mt-1.5 leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {locale === 'ar' ? insight.whyItMattersAr : insight.whyItMattersEn}
                </p>
              </div>

              <div className="rounded-2xl border border-orange-500/30 bg-orange-500/[0.06] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-orange-500">
                  {t.insightsPage.recommendedAction}
                </p>
                <p className="mt-1.5 leading-relaxed text-zinc-800 dark:text-zinc-200">
                  {locale === 'ar' ? insight.recommendedActionAr : insight.recommendedActionEn}
                </p>
              </div>

              {(insight.expectedImpactEn || insight.expectedImpactAr) && (
                <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.05] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    {t.insightsPage.expectedImpact}
                  </p>
                  <p className="mt-1.5 text-zinc-700 dark:text-zinc-200">
                    {locale === 'ar' ? insight.expectedImpactAr : insight.expectedImpactEn}
                  </p>
                </div>
              )}
            </div>

            {insight.chartSeries.length > 0 && (
              <div className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
                <p className="mb-3 text-xs font-bold text-zinc-500 dark:text-zinc-400">
                  {t.insightsPage.drawer.supportingChart}
                </p>
                <div className="h-44 w-full" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={insight.chartSeries}>
                      <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                      <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="current" fill="#f97316" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {insight.relatedEntity && (
              <Link
                href={
                  insight.relatedEntity.type === 'customer'
                    ? `/customers?select=${encodeURIComponent(insight.relatedEntity.id)}`
                    : insight.relatedEntity.type === 'product'
                      ? `/products?q=${encodeURIComponent(insight.relatedEntity.id)}`
                      : `/orders/${insight.relatedEntity.id}`
                }
                onClick={onClose}
                className="flex items-center justify-between rounded-xl border border-zinc-200 px-4 py-3 text-xs font-semibold hover:border-orange-500 hover:text-orange-500 dark:border-zinc-800"
              >
                <span>
                  {t.insightsPage.relatedEntity}: {insight.relatedEntity.label}
                </span>
                <ArrowUpRight size={14} className="rtl:rotate-[-90deg]" />
              </Link>
            )}

            <div className="mt-auto flex flex-wrap gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
              {state !== 'resolved' ? (
                <button
                  type="button"
                  onClick={() => onUpdateState(insight.id, 'resolved')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-semibold text-white hover:bg-emerald-500"
                >
                  <CheckCheck size={14} /> {t.insightsPage.actions.resolve}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onUpdateState(insight.id, 'read')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-zinc-200 px-3.5 text-xs font-semibold dark:border-zinc-800"
                >
                  <RotateCcw size={14} /> {t.insightsPage.actions.reopen}
                </button>
              )}
              {state !== 'dismissed' && (
                <button
                  type="button"
                  onClick={() => onUpdateState(insight.id, 'dismissed')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-zinc-200 px-3.5 text-xs font-semibold text-zinc-600 hover:border-red-500/40 hover:text-red-500 dark:border-zinc-800 dark:text-zinc-300"
                >
                  <EyeOff size={14} /> {t.insightsPage.actions.dismiss}
                </button>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

export default function InsightsPage() {
  const { t, locale } = useI18n();
  const filters = useFilters();
  const { orders, productsCatalog, insightStates, setInsightState } = useWorkspace();
  const { toast } = useToast();

  const [priorityFilter, setPriorityFilter] = useState<InsightPriority | 'All'>('All');
  const [catFilter, setCatFilter] = useState<InsightCategory | 'All'>('All');
  const [showArchived, setShowArchived] = useState(false);
  const [sortBy, setSortBy] = useState<'impact' | 'priority'>('impact');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const currentOrders = useMemo(() => filterOrders(orders, filters), [orders, filters]);
  const prevOrders = useMemo(() => previousPeriodOrders(orders, filters), [orders, filters]);

  const rawInsights = useMemo(
    () => generateDecisionInsights(currentOrders, prevOrders, orders, filters, locale, productsCatalog),
    [currentOrders, prevOrders, orders, filters, locale, productsCatalog],
  );

  const visible = useMemo(() => {
    const list = rawInsights.filter((ins) => {
      const st: InsightState = insightStates[ins.id] ?? 'unread';
      if (!showArchived && (st === 'resolved' || st === 'dismissed')) return false;
      if (priorityFilter !== 'All' && ins.priority !== priorityFilter) return false;
      if (catFilter !== 'All' && ins.category !== catFilter) return false;
      return true;
    });
    list.sort((a, b) =>
      sortBy === 'priority'
        ? PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority] || b.impactScore - a.impactScore
        : b.impactScore - a.impactScore,
    );
    return list;
  }, [rawInsights, insightStates, showArchived, priorityFilter, catFilter, sortBy]);

  const selectedInsight = useMemo(
    () => (selectedId ? rawInsights.find((i) => i.id === selectedId) ?? null : null),
    [rawInsights, selectedId],
  );

  function updateState(id: string, next: InsightState) {
    setInsightState(id, next);
    toast(t.toasts.insightUpdated);
  }

  return (
    <div className="flex flex-col gap-6">
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/25 bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-500">
          <Lightbulb size={12} />
          {t.insightsPage.eyebrow}
        </span>
        <h1 className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          {t.insightsPage.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-500 dark:text-zinc-400">
          {t.insightsPage.subtitle}
        </p>
      </motion.div>

      <Filters />

      {/* Decision Center Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as InsightPriority | 'All')}
            className="h-9 rounded-xl border border-zinc-200 bg-transparent px-3 text-xs font-medium dark:border-zinc-800"
          >
            <option value="All">{t.insightsPage.filters.allPriorities}</option>
            {(['Critical', 'High', 'Medium', 'Low'] as const).map((p) => (
              <option key={p} value={p}>{t.insightsPage.priorities[p]}</option>
            ))}
          </select>

          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as InsightCategory | 'All')}
            className="h-9 rounded-xl border border-zinc-200 bg-transparent px-3 text-xs font-medium dark:border-zinc-800"
          >
            <option value="All">{t.insightsPage.filters.allCategories}</option>
            {(['Revenue', 'Orders', 'Customers', 'Products', 'Inventory', 'Operations'] as const).map((c) => (
              <option key={c} value={c}>{t.insightsPage.categories[c]}</option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'impact' | 'priority')}
            className="h-9 rounded-xl border border-zinc-200 bg-transparent px-3 text-xs font-medium dark:border-zinc-800"
          >
            <option value="impact">{t.insightsPage.filters.sortImpact}</option>
            <option value="priority">{t.insightsPage.filters.sortPriority}</option>
          </select>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-300">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
            className="h-4 w-4 accent-orange-500"
          />
          {t.insightsPage.filters.showResolved}
        </label>
      </div>

      {/* Decision Cards */}
      {visible.length === 0 ? (
        <div className="peak-surface rounded-3xl border border-zinc-200 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <p className="font-display text-lg font-bold">{t.insightsPage.emptyTitle}</p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{t.insightsPage.emptyDesc}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {visible.map((ins) => {
            const st: InsightState = insightStates[ins.id] ?? 'unread';
            return (
              <motion.article
                key={ins.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="peak-surface flex flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm transition-colors hover:border-orange-500/40 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${PRIORITY_STYLE[ins.priority]}`}>
                        {t.insightsPage.priorities[ins.priority]}
                      </span>
                      <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                        {t.insightsPage.categories[ins.category]}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-zinc-400">
                      {t.insightsPage.states[st]} · {ins.createdAt}
                    </span>
                  </div>

                  <h2 className="font-display mt-3 text-lg font-bold">
                    {locale === 'ar' ? ins.titleAr : ins.titleEn}
                  </h2>

                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {ins.metrics.map((m) => (
                      <div key={m.labelEn} className="rounded-xl bg-zinc-50 px-3 py-2 dark:bg-zinc-950">
                        <p className="text-[10px] text-zinc-400">{locale === 'ar' ? m.labelAr : m.labelEn}</p>
                        <p className="font-display text-sm font-bold text-orange-500">{m.value}</p>
                      </div>
                    ))}
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                    <strong className="text-zinc-700 dark:text-zinc-200">{t.insightsPage.whyMatters}: </strong>
                    {locale === 'ar' ? ins.whyItMattersAr : ins.whyItMattersEn}
                  </p>
                  <p className="mt-2 rounded-xl border border-orange-500/20 bg-orange-500/[0.05] px-3 py-2 text-xs text-zinc-700 dark:text-zinc-200">
                    <strong className="text-orange-500">{t.insightsPage.recommendedAction}: </strong>
                    {locale === 'ar' ? ins.recommendedActionAr : ins.recommendedActionEn}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                  <div className="flex flex-wrap gap-1.5">
                    {st === 'unread' && (
                      <button
                        type="button"
                        onClick={() => updateState(ins.id, 'read')}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 px-2.5 text-xs font-semibold hover:border-orange-500 hover:text-orange-500 dark:border-zinc-800"
                      >
                        <Check size={12} /> {t.insightsPage.actions.markRead}
                      </button>
                    )}
                    {st !== 'resolved' ? (
                      <button
                        type="button"
                        onClick={() => updateState(ins.id, 'resolved')}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-600/15 px-2.5 text-xs font-semibold text-emerald-600 hover:bg-emerald-600 hover:text-white dark:text-emerald-400"
                      >
                        <CheckCheck size={12} /> {t.insightsPage.actions.resolve}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => updateState(ins.id, 'read')}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 px-2.5 text-xs font-semibold dark:border-zinc-800"
                      >
                        <RotateCcw size={12} /> {t.insightsPage.actions.reopen}
                      </button>
                    )}
                    {st !== 'dismissed' && (
                      <button
                        type="button"
                        onClick={() => updateState(ins.id, 'dismissed')}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 px-2.5 text-xs font-semibold text-zinc-500 hover:text-red-500 dark:border-zinc-800"
                      >
                        <EyeOff size={12} /> {t.insightsPage.actions.dismiss}
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (st === 'unread') setInsightState(ins.id, 'read');
                      setSelectedId(ins.id);
                    }}
                    className="inline-flex h-8 items-center gap-1 rounded-lg bg-orange-500 px-3 text-xs font-semibold text-white hover:bg-orange-400"
                  >
                    {t.insightsPage.actions.inspect}
                    <ArrowUpRight size={13} className="rtl:rotate-[-90deg]" />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      <InsightDetailDrawer
        insight={selectedInsight}
        state={selectedInsight ? insightStates[selectedInsight.id] ?? 'unread' : 'unread'}
        onClose={() => setSelectedId(null)}
        onUpdateState={updateState}
      />
    </div>
  );
}
