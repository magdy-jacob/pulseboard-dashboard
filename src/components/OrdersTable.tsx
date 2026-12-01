'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Order, OrderStatus, fmtCurrency, fmtDate, fmtNumber } from '@/lib/data';
import { useI18n } from '@/lib/i18n';
import { EmptyState } from './EmptyState';

type SortKey = 'date' | 'amount' | 'customer';

const STATUS_STYLE: Record<OrderStatus, string> = {
  Delivered: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  Shipped: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
  Processing: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  Cancelled: 'bg-red-500/10 text-red-600 dark:text-red-400',
};

const PAGE_SIZE = 8;

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { t } = useI18n();
  return (
    <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[status]}`}>
      {t.statuses[status]}
    </span>
  );
}

function SortHeader({
  label,
  sortKey,
  activeKey,
  sortDir,
  onToggle,
}: {
  label: string;
  sortKey: SortKey;
  activeKey: SortKey;
  sortDir: 'asc' | 'desc';
  onToggle: (k: SortKey) => void;
}) {
  const active = activeKey === sortKey;
  return (
    <button
      type="button"
      onClick={() => onToggle(sortKey)}
      className={`inline-flex items-center gap-1 font-semibold transition-colors ${
        active ? 'text-orange-500' : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
      }`}
    >
      {label}
      {active && (sortDir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
    </button>
  );
}

export function OrdersTable({ orders, onResetFilters }: { orders: Order[]; onResetFilters?: () => void }) {
  const { t, locale } = useI18n();
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = q
      ? orders.filter(
          (o) =>
            o.customer.toLowerCase().includes(q) ||
            o.product.toLowerCase().includes(q) ||
            o.id.toLowerCase().includes(q),
        )
      : [...orders];
    rows.sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      if (sortKey === 'date') return (a.date.getTime() - b.date.getTime()) * dir;
      if (sortKey === 'amount') return (a.amount - b.amount) * dir;
      return a.customer.localeCompare(b.customer) * dir;
    });
    return rows;
  }, [orders, query, sortKey, sortDir]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const rows = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  function toggleSort(key: SortKey) {
    setPage(0);
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  }

  const pageSummary = t.orders.pageOf
    .replace('{current}', fmtNumber(safePage + 1, locale))
    .replace('{total}', fmtNumber(pageCount, locale));

  return (
    <div className="peak-surface relative rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 p-4 dark:border-zinc-800">
        <h2 className="font-display text-base font-bold">{t.orders.tableTitle}</h2>
        <div className="relative">
          <Search size={15} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
            placeholder={t.orders.searchPlaceholder}
            className="h-9 w-64 max-w-full rounded-xl border border-zinc-200 bg-transparent pe-3 ps-9 text-sm outline-none transition-colors placeholder:text-zinc-400 focus:border-orange-500 dark:border-zinc-800"
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState onReset={onResetFilters} />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-start text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-xs uppercase tracking-wide dark:border-zinc-800">
                  <th className="px-4 py-3 text-start">
                    <SortHeader
                      label={t.orders.columns.order}
                      sortKey="customer"
                      activeKey={sortKey}
                      sortDir={sortDir}
                      onToggle={toggleSort}
                    />
                  </th>
                  <th className="px-4 py-3 text-start text-zinc-500 dark:text-zinc-400">
                    {t.orders.columns.product}
                  </th>
                  <th className="px-4 py-3 text-start text-zinc-500 dark:text-zinc-400">
                    {t.orders.columns.status}
                  </th>
                  <th className="px-4 py-3 text-start">
                    <SortHeader
                      label={t.orders.columns.date}
                      sortKey="date"
                      activeKey={sortKey}
                      sortDir={sortDir}
                      onToggle={toggleSort}
                    />
                  </th>
                  <th className="px-4 py-3 text-end">
                    <SortHeader
                      label={t.orders.columns.total}
                      sortKey="amount"
                      activeKey={sortKey}
                      sortDir={sortDir}
                      onToggle={toggleSort}
                    />
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((o, i) => (
                  <motion.tr
                    key={o.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03, duration: 0.25 }}
                    className="group border-b border-zinc-100 transition-colors last:border-0 hover:bg-orange-500/[0.04] dark:border-zinc-800/60"
                  >
                    <td className="px-4 py-3">
                      <Link href={`/orders/${o.id}`} className="block">
                        <span className="font-semibold text-zinc-900 group-hover:text-orange-500 dark:text-zinc-100">
                          {o.customer}
                        </span>
                        <span className="block text-xs text-zinc-400">{o.id}</span>
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-zinc-700 dark:text-zinc-300">{o.product}</span>
                      <span className="block text-xs text-zinc-400">{t.categories[o.category]}</span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400">{fmtDate(o.date, locale)}</td>
                    <td className="px-4 py-3 text-end font-semibold">{fmtCurrency(o.amount, locale)}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-zinc-200 px-4 py-3 text-sm dark:border-zinc-800">
            <span className="text-xs text-zinc-400">
              {fmtNumber(filtered.length, locale)} {t.orders.ordersCount}, {pageSummary}
            </span>
            <div className="flex gap-1">
              <button
                type="button"
                aria-label={t.orders.prevPage}
                disabled={safePage === 0}
                onClick={() => setPage(safePage - 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:border-orange-500/60 hover:text-orange-500 disabled:opacity-30 dark:border-zinc-800"
              >
                <ChevronLeft size={15} className="rtl:rotate-180" />
              </button>
              <button
                type="button"
                aria-label={t.orders.nextPage}
                disabled={safePage >= pageCount - 1}
                onClick={() => setPage(safePage + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:border-orange-500/60 hover:text-orange-500 disabled:opacity-30 dark:border-zinc-800"
              >
                <ChevronRight size={15} className="rtl:rotate-180" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
