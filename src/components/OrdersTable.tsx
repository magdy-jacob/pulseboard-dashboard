'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Order, OrderStatus, fmtCurrency, fmtDate } from '@/lib/data';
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
  return (
    <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[status]}`}>
      {status}
    </span>
  );
}

export function OrdersTable({ orders, onResetFilters }: { orders: Order[]; onResetFilters?: () => void }) {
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

  function SortHeader({ label, k }: { label: string; k: SortKey }) {
    const active = sortKey === k;
    return (
      <button
        type="button"
        onClick={() => toggleSort(k)}
        className={`inline-flex items-center gap-1 font-semibold transition-colors ${
          active ? 'text-orange-500' : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
        }`}
      >
        {label}
        {active && (sortDir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
      </button>
    );
  }

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 p-4 dark:border-zinc-800">
        <h2 className="font-display text-base font-bold">Orders</h2>
        <div className="relative">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
            placeholder="Search customer, product, ID"
            className="h-9 w-64 max-w-full rounded-lg border border-zinc-200 bg-transparent pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-zinc-400 focus:border-orange-500 dark:border-zinc-800"
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState onReset={onResetFilters} />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-xs uppercase tracking-wide dark:border-zinc-800">
                  <th className="px-4 py-3"><SortHeader label="Order" k="customer" /></th>
                  <th className="px-4 py-3 text-zinc-500 dark:text-zinc-400">Product</th>
                  <th className="px-4 py-3 text-zinc-500 dark:text-zinc-400">Status</th>
                  <th className="px-4 py-3"><SortHeader label="Date" k="date" /></th>
                  <th className="px-4 py-3 text-right"><SortHeader label="Total" k="amount" /></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((o, i) => (
                  <motion.tr
                    key={o.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.3 }}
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
                      <span className="block text-xs text-zinc-400">{o.category}</span>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                    <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400">{fmtDate(o.date)}</td>
                    <td className="px-4 py-3 text-right font-semibold">{fmtCurrency(o.amount)}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-zinc-200 px-4 py-3 text-sm dark:border-zinc-800">
            <span className="text-xs text-zinc-400">
              {filtered.length} orders, page {safePage + 1} of {pageCount}
            </span>
            <div className="flex gap-1">
              <button
                type="button"
                aria-label="Previous page"
                disabled={safePage === 0}
                onClick={() => setPage(safePage - 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:border-orange-500/60 hover:text-orange-500 disabled:opacity-30 dark:border-zinc-800"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                aria-label="Next page"
                disabled={safePage >= pageCount - 1}
                onClick={() => setPage(safePage + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:border-orange-500/60 hover:text-orange-500 disabled:opacity-30 dark:border-zinc-800"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
