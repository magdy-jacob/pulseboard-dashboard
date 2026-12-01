'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Globe,
  Kanban,
  LayoutGrid,
  RotateCcw,
  Sliders,
  ArrowUpRight,
  GripVertical,
} from 'lucide-react';
import {
  Order,
  OrderStatus,
  REFERENCE_NOW,
  STATUSES,
  fmtCountry,
  fmtCurrency,
  fmtDate,
  fmtNumber,
  revenueByCountry,
} from '@/lib/data';
import { useI18n } from '@/lib/i18n';
import { useFilters } from './FilterContext';
import { ThemeToggle } from './ThemeToggle';
import { LanguageToggle } from './LanguageToggle';

type WorkspaceTab = 'overview' | 'kanban' | 'calendar' | 'settings';

const STATUS_ACCENT: Record<OrderStatus, string> = {
  Processing: 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400',
  Shipped: 'border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400',
  Delivered: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  Cancelled: 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400',
};

const KANBAN_ORDER: OrderStatus[] = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];

/**
 * Inspired by @codeandchill/fernly-project-dashboard on 21st.dev:
 * Bento Overview, Drag-and-Drop Kanban Board, Sliding Month Calendar, and Live Workspace Controls,
 * adapted to PulseBoard's orange (#f97316) & zinc color system and full bilingual RTL/LTR.
 */
export function FernlyWorkspace({ orders }: { orders: Order[] }) {
  const { t, locale, isRtl } = useI18n();
  const filters = useFilters();
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [compact, setCompact] = useState(false);
  const [statusOverrides, setStatusOverrides] = useState<Record<string, OrderStatus>>({});
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<OrderStatus | null>(null);

  // Calendar state (relative to REFERENCE_NOW: Nov 2026)
  const [monthOffset, setMonthOffset] = useState(0);
  const [monthDir, setMonthDir] = useState(1);
  const [selectedDayKey, setSelectedDayKey] = useState<string>(REFERENCE_NOW.toISOString().slice(0, 10));

  const effectiveOrders = useMemo(
    () =>
      orders.map((o) => ({
        ...o,
        status: statusOverrides[o.id] ?? o.status,
      })),
    [orders, statusOverrides],
  );

  // Overview stats
  const deliveredCount = useMemo(
    () => effectiveOrders.filter((o) => o.status === 'Delivered').length,
    [effectiveOrders],
  );
  const fulfillmentRate = effectiveOrders.length
    ? Math.round((deliveredCount / effectiveOrders.length) * 100)
    : 0;
  const avgItems = effectiveOrders.length
    ? (effectiveOrders.reduce((s, o) => s + o.quantity, 0) / effectiveOrders.length).toFixed(1)
    : '0';
  const topMarkets = useMemo(() => revenueByCountry(effectiveOrders, 4), [effectiveOrders]);
  const maxMarketRev = Math.max(...topMarkets.map((m) => m.revenue), 1);

  // Kanban sample (capped to 16 most recent filtered orders so columns stay crisp & responsive)
  const kanbanPool = useMemo(() => effectiveOrders.slice(0, 16), [effectiveOrders]);

  function moveOrder(orderId: string, nextStatus: OrderStatus) {
    setStatusOverrides((prev) => ({ ...prev, [orderId]: nextStatus }));
  }

  function stepStatus(order: Order, delta: -1 | 1) {
    const idx = KANBAN_ORDER.indexOf(order.status);
    const nextIdx = idx + delta;
    if (nextIdx >= 0 && nextIdx < KANBAN_ORDER.length) {
      moveOrder(order.id, KANBAN_ORDER[nextIdx]);
    }
  }

  // Sliding Month Calendar computation
  const calendarDate = useMemo(
    () => new Date(Date.UTC(REFERENCE_NOW.getUTCFullYear(), REFERENCE_NOW.getUTCMonth() + monthOffset, 1)),
    [monthOffset],
  );
  const year = calendarDate.getUTCFullYear();
  const month = calendarDate.getUTCMonth();
  const monthLabel = calendarDate.toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  const ordersByDay = useMemo(() => {
    const map = new Map<string, Order[]>();
    for (const o of effectiveOrders) {
      const k = o.date.toISOString().slice(0, 10);
      const list = map.get(k) ?? [];
      list.push(o);
      map.set(k, list);
    }
    return map;
  }, [effectiveOrders]);

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const cells: { key: string; day: number | null; iso?: string }[] = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ key: `pad-${i}`, day: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ key: iso, day: d, iso });
    }
    return cells;
  }, [year, month]);

  const selectedDayOrders = ordersByDay.get(selectedDayKey) ?? [];

  const tabs: { key: WorkspaceTab; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
    { key: 'overview', label: t.fernly.tabs.overview, icon: LayoutGrid },
    { key: 'kanban', label: t.fernly.tabs.kanban, icon: Kanban },
    { key: 'calendar', label: t.fernly.tabs.calendar, icon: CalendarDays },
    { key: 'settings', label: t.fernly.tabs.settings, icon: Sliders },
  ];

  const padClass = compact ? 'p-3.5' : 'p-5';

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.45, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="peak-surface rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-6"
    >
      {/* Workspace Header & Tab Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-100 pb-5 dark:border-zinc-800 lg:flex-row lg:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/25 bg-orange-500/10 px-3 py-1 text-[11px] font-semibold text-orange-500">
            <LayoutGrid size={12} />
            {t.fernly.badge}
          </span>
          <h2 className="font-display mt-2.5 text-xl font-bold tracking-tight sm:text-2xl">
            {t.fernly.title}
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 sm:text-sm">
            {t.fernly.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-800 dark:bg-zinc-950">
          {tabs.map(({ key, label, icon: Icon }) => {
            const active = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'text-white'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="fernly-workspace-tab"
                    className="absolute inset-0 rounded-xl bg-orange-500 shadow-sm shadow-orange-500/30"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <Icon size={14} />
                <span className="relative">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="mt-5">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="grid grid-cols-1 gap-4 lg:grid-cols-12"
            >
              {/* Bento Card A: Fulfillment Ring + Basket Size */}
              <div className={`flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-zinc-50/70 dark:border-zinc-800 dark:bg-zinc-950/70 lg:col-span-4 ${padClass}`}>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      {t.fernly.overview.fulfillmentRate}
                    </p>
                    <p className="font-display mt-1.5 text-3xl font-bold text-orange-500">
                      {fulfillmentRate}%
                    </p>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      {t.fernly.overview.fulfillmentHint}
                    </p>
                  </div>
                  <div className="relative flex h-20 w-20 shrink-0 items-center justify-center" dir="ltr">
                    <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90">
                      <circle
                        cx="32"
                        cy="32"
                        r="26"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="6"
                        className="text-zinc-200 dark:text-zinc-800"
                      />
                      <motion.circle
                        cx="32"
                        cy="32"
                        r="26"
                        fill="none"
                        stroke="#f97316"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * 26}
                        initial={{ strokeDashoffset: 2 * Math.PI * 26 }}
                        animate={{ strokeDashoffset: 2 * Math.PI * 26 * (1 - fulfillmentRate / 100) }}
                        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </svg>
                    <span className="font-display absolute text-xs font-bold">{deliveredCount}</span>
                  </div>
                </div>

                <div className="border-t border-zinc-200/80 pt-3.5 dark:border-zinc-800">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      {t.fernly.overview.avgBasket}
                    </span>
                    <span className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-100">
                      {avgItems}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-zinc-400">{t.fernly.overview.avgBasketHint}</p>
                </div>
              </div>

              {/* Bento Card B: Top Regional Markets */}
              <div className={`rounded-2xl border border-zinc-200 bg-zinc-50/70 dark:border-zinc-800 dark:bg-zinc-950/70 lg:col-span-4 ${padClass}`}>
                <div className="mb-3.5 flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold">{t.fernly.overview.topMarkets}</h3>
                  <Globe size={15} className="text-orange-500" />
                </div>
                <div className="flex flex-col gap-3">
                  {topMarkets.map((m) => (
                    <div key={m.country}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                          {fmtCountry(m.country, locale)}
                        </span>
                        <span className="font-display font-bold text-orange-500">
                          {fmtCurrency(m.revenue, locale)}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(m.revenue / maxMarketRev) * 100}%` }}
                          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                          className="h-full rounded-full bg-gradient-to-r from-orange-600 to-orange-400"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bento Card C: Live Order Stream */}
              <div className={`rounded-2xl border border-zinc-200 bg-zinc-50/70 dark:border-zinc-800 dark:bg-zinc-950/70 lg:col-span-4 ${padClass}`}>
                <h3 className="font-display mb-3 text-sm font-bold">{t.fernly.overview.recentActivity}</h3>
                <div className="flex flex-col gap-2">
                  {effectiveOrders.slice(0, 4).map((o) => (
                    <Link
                      key={o.id}
                      href={`/orders/${o.id}`}
                      className="group flex items-center justify-between gap-2 rounded-xl border border-zinc-200/80 bg-white px-3 py-2 text-xs transition-colors hover:border-orange-500/40 dark:border-zinc-800 dark:bg-zinc-900"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-zinc-900 group-hover:text-orange-500 dark:text-zinc-100">
                          {o.customer}
                        </p>
                        <p className="truncate text-[11px] text-zinc-400">
                          {o.id} · {t.statuses[o.status]}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="font-display font-bold">{fmtCurrency(o.amount, locale)}</span>
                        <ArrowUpRight size={13} className="text-zinc-400 group-hover:text-orange-500 rtl:rotate-[-90deg]" />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'kanban' && (
            <motion.div
              key="kanban"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.fernly.kanban.hint}</p>
                {Object.keys(statusOverrides).length > 0 && (
                  <button
                    type="button"
                    onClick={() => setStatusOverrides({})}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-orange-500/30 bg-orange-500/10 px-3 py-1.5 text-xs font-semibold text-orange-500 transition-colors hover:bg-orange-500 hover:text-white"
                  >
                    <RotateCcw size={12} />
                    {t.fernly.kanban.resetBoard}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                {STATUSES.map((colStatus) => {
                  const colItems = kanbanPool.filter((o) => o.status === colStatus);
                  const isOver = dragOverCol === colStatus;
                  const colIdx = KANBAN_ORDER.indexOf(colStatus);

                  return (
                    <div
                      key={colStatus}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverCol(colStatus);
                      }}
                      onDragLeave={() => setDragOverCol(null)}
                      onDrop={(e) => {
                        e.preventDefault();
                        const droppedId = draggedId || e.dataTransfer.getData('text/plain');
                        if (droppedId) moveOrder(droppedId, colStatus);
                        setDraggedId(null);
                        setDragOverCol(null);
                      }}
                      className={`flex min-h-[260px] flex-col gap-2.5 rounded-2xl border p-3 transition-colors ${
                        isOver
                          ? 'border-orange-500 bg-orange-500/[0.06]'
                          : 'border-zinc-200 bg-zinc-50/70 dark:border-zinc-800 dark:bg-zinc-950/70'
                      }`}
                    >
                      <div className="flex items-center justify-between px-1">
                        <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_ACCENT[colStatus]}`}>
                          {t.statuses[colStatus]}
                        </span>
                        <span className="font-mono text-xs font-bold text-zinc-400">
                          {fmtNumber(colItems.length, locale)}
                        </span>
                      </div>

                      {colItems.length === 0 ? (
                        <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-zinc-200 p-4 text-center text-xs text-zinc-400 dark:border-zinc-800">
                          {t.fernly.kanban.emptyCol}
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2">
                          {colItems.map((ord) => (
                            <div
                              key={ord.id}
                              draggable
                              onDragStart={(e) => {
                                setDraggedId(ord.id);
                                e.dataTransfer.setData('text/plain', ord.id);
                              }}
                              onDragEnd={() => {
                                setDraggedId(null);
                                setDragOverCol(null);
                              }}
                              className={`cursor-grab rounded-xl border border-zinc-200 bg-white transition-all hover:border-orange-500/40 active:cursor-grabbing dark:border-zinc-800 dark:bg-zinc-900 ${
                                compact ? 'p-2.5' : 'p-3'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <GripVertical size={13} className="shrink-0 text-zinc-400" />
                                  <Link
                                    href={`/orders/${ord.id}`}
                                    className="truncate text-xs font-bold text-zinc-900 hover:text-orange-500 dark:text-zinc-100"
                                  >
                                    {ord.customer}
                                  </Link>
                                </div>
                                <span className="font-display shrink-0 text-xs font-bold text-orange-500">
                                  {fmtCurrency(ord.amount, locale)}
                                </span>
                              </div>
                              <p className="mt-1 truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                                {ord.product}
                              </p>
                              <div className="mt-2.5 flex items-center justify-between border-t border-zinc-100 pt-2 text-[11px] dark:border-zinc-800/80">
                                <span className="font-mono text-zinc-400">
                                  {ord.id} · {t.fernly.kanban.qty} {fmtNumber(ord.quantity, locale)}
                                </span>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={colIdx === 0}
                                    onClick={() => stepStatus(ord, -1)}
                                    aria-label={t.fernly.kanban.movePrev}
                                    className="flex h-6 w-6 items-center justify-center rounded-md border border-zinc-200 text-zinc-500 hover:border-orange-500 hover:text-orange-500 disabled:opacity-25 dark:border-zinc-800"
                                  >
                                    <ChevronLeft size={12} className="rtl:rotate-180" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={colIdx === KANBAN_ORDER.length - 1}
                                    onClick={() => stepStatus(ord, 1)}
                                    aria-label={t.fernly.kanban.moveNext}
                                    className="flex h-6 w-6 items-center justify-center rounded-md border border-zinc-200 text-zinc-500 hover:border-orange-500 hover:text-orange-500 disabled:opacity-25 dark:border-zinc-800"
                                  >
                                    <ChevronRight size={12} className="rtl:rotate-180" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {activeTab === 'calendar' && (
            <motion.div
              key="calendar"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="grid grid-cols-1 gap-5 lg:grid-cols-12"
            >
              {/* Sliding Month Calendar Grid */}
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/70 lg:col-span-7">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-display text-base font-bold">{monthLabel}</h3>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={t.fernly.calendar.prevMonth}
                      onClick={() => {
                        setMonthDir(-1);
                        setMonthOffset((m) => m - 1);
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors hover:border-orange-500 hover:text-orange-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                    >
                      <ChevronLeft size={15} className="rtl:rotate-180" />
                    </button>
                    <button
                      type="button"
                      aria-label={t.fernly.calendar.nextMonth}
                      onClick={() => {
                        setMonthDir(1);
                        setMonthOffset((m) => m + 1);
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors hover:border-orange-500 hover:text-orange-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                    >
                      <ChevronRight size={15} className="rtl:rotate-180" />
                    </button>
                  </div>
                </div>

                <div className="mb-2 grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-zinc-400">
                  {t.fernly.calendar.weekdays.map((wd) => (
                    <span key={wd}>{wd}</span>
                  ))}
                </div>

                <div className="overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${year}-${month}`}
                      initial={{ x: monthDir * (isRtl ? -28 : 28), opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      exit={{ x: monthDir * (isRtl ? 28 : -28), opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="grid grid-cols-7 gap-1.5"
                    >
                      {calendarCells.map((cell) => {
                        if (!cell.day || !cell.iso) {
                          return <div key={cell.key} className="h-12 rounded-xl" />;
                        }
                        const dayOrders = ordersByDay.get(cell.iso) ?? [];
                        const selected = selectedDayKey === cell.iso;
                        return (
                          <button
                            key={cell.key}
                            type="button"
                            onClick={() => setSelectedDayKey(cell.iso!)}
                            className={`flex h-12 flex-col items-center justify-center rounded-xl border text-xs font-semibold transition-all ${
                              selected
                                ? 'border-orange-500 bg-orange-500 text-white shadow-md shadow-orange-500/25'
                                : dayOrders.length > 0
                                  ? 'border-orange-500/30 bg-orange-500/10 text-zinc-900 hover:border-orange-500 dark:text-zinc-100'
                                  : 'border-zinc-200/70 bg-white text-zinc-500 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400'
                            }`}
                          >
                            <span>{fmtNumber(cell.day, locale)}</span>
                            {dayOrders.length > 0 && (
                              <span
                                className={`mt-0.5 text-[10px] font-bold ${
                                  selected ? 'text-white/90' : 'text-orange-500'
                                }`}
                              >
                                •{fmtNumber(dayOrders.length, locale)}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Day Inspector */}
              <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/70 lg:col-span-5">
                <div>
                  <p className="text-xs font-semibold text-orange-500">
                    {t.fernly.calendar.ordersOnDay} {fmtDate(new Date(`${selectedDayKey}T12:00:00Z`), locale)}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">{t.fernly.calendar.selectDayHint}</p>

                  <div className="mt-4 flex flex-col gap-2">
                    {selectedDayOrders.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-zinc-200 p-6 text-center text-xs text-zinc-400 dark:border-zinc-800">
                        {t.fernly.calendar.noOrdersDay}
                      </div>
                    ) : (
                      selectedDayOrders.slice(0, 5).map((ord) => (
                        <Link
                          key={ord.id}
                          href={`/orders/${ord.id}`}
                          className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-xs transition-colors hover:border-orange-500/40 dark:border-zinc-800 dark:bg-zinc-900"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold">{ord.customer}</p>
                            <p className="truncate text-[11px] text-zinc-400">
                              {ord.product} · {t.statuses[ord.status]}
                            </p>
                          </div>
                          <span className="font-display shrink-0 font-bold text-orange-500">
                            {fmtCurrency(ord.amount, locale)}
                          </span>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="grid grid-cols-1 gap-4 lg:grid-cols-12"
            >
              <div className="divide-y divide-zinc-200/80 rounded-2xl border border-zinc-200 bg-zinc-50/70 px-5 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950/70 lg:col-span-8">
                <div className="py-4">
                  <h3 className="font-display text-sm font-bold">{t.fernly.controls.workspaceTitle}</h3>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    {t.fernly.controls.workspaceDesc}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <p className="text-sm font-semibold">{t.fernly.controls.languageLabel}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.fernly.controls.languageDesc}</p>
                  </div>
                  <LanguageToggle />
                </div>

                <div className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <p className="text-sm font-semibold">{t.fernly.controls.themeLabel}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.fernly.controls.themeDesc}</p>
                  </div>
                  <ThemeToggle />
                </div>

                <div className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <p className="text-sm font-semibold">{t.fernly.controls.compactLabel}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.fernly.controls.compactDesc}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={compact}
                    aria-label={t.fernly.controls.compactLabel}
                    onClick={() => setCompact((c) => !c)}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                      compact ? 'bg-orange-500' : 'bg-zinc-300 dark:bg-zinc-700'
                    }`}
                  >
                    <motion.span
                      layout
                      transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow ${
                        compact ? 'end-0.5' : 'start-0.5'
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-orange-500/25 bg-orange-500/[0.06] p-5 lg:col-span-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-orange-500">
                    {t.fernly.controls.activeFilterSummary}
                  </p>
                  <dl className="mt-4 space-y-2.5 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-zinc-500 dark:text-zinc-400">{t.filters.ranges[filters.range]}</dt>
                      <dd className="font-semibold">{fmtNumber(effectiveOrders.length, locale)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-zinc-500 dark:text-zinc-400">{t.filters.filterByCategory}</dt>
                      <dd className="font-semibold">
                        {filters.category === 'All' ? t.filters.allCategories : t.categories[filters.category]}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-zinc-500 dark:text-zinc-400">{t.filters.filterByStatus}</dt>
                      <dd className="font-semibold">
                        {filters.status === 'All' ? t.filters.allStatuses : t.statuses[filters.status]}
                      </dd>
                    </div>
                  </dl>
                </div>
                <p className="mt-6 text-[11px] text-zinc-500 dark:text-zinc-400">
                  {t.nav.portfolioHint}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
