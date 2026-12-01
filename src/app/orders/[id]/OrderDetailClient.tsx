'use client';

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { motion } from 'motion/react';
import { ArrowLeft, Mail, MapPin, Package, CreditCard, CalendarDays } from 'lucide-react';
import { ORDERS, fmtCurrency, fmtDate, OrderStatus } from '@/lib/data';
import { StatusBadge } from '@/components/OrdersTable';

const TIMELINE: Record<OrderStatus, number> = {
  Processing: 1,
  Shipped: 2,
  Delivered: 3,
  Cancelled: 1,
};

const STEPS = ['Order placed', 'Processing', 'Shipped', 'Delivered'];

export default function OrderDetailClient({ id }: { id: string }) {
  const order = ORDERS.find((o) => o.id === id);
  if (!order) notFound();

  const reached = order.status === 'Cancelled' ? 1 : TIMELINE[order.status] + 1;

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <Link
          href="/orders"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-orange-500 dark:text-zinc-400"
        >
          <ArrowLeft size={15} /> Back to orders
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl font-bold tracking-tight">{order.id}</h1>
          <StatusBadge status={order.status} />
        </div>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Placed on {fmtDate(order.date)}</p>
      </motion.div>

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.45 }}
        className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 className="font-display mb-4 text-base font-bold">Status</h2>
        {order.status === 'Cancelled' ? (
          <p className="text-sm text-red-500">This order was cancelled before shipping.</p>
        ) : (
          <ol className="flex flex-col gap-0">
            {STEPS.map((step, i) => {
              const done = i < reached;
              const last = i === STEPS.length - 1;
              return (
                <li key={step} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <motion.span
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.2 + i * 0.12 }}
                      className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                        done
                          ? 'border-orange-500 bg-orange-500'
                          : 'border-zinc-300 bg-transparent dark:border-zinc-700'
                      }`}
                    >
                      {done && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </motion.span>
                    {!last && (
                      <span className={`h-6 w-0.5 ${i + 1 < reached ? 'bg-orange-500' : 'bg-zinc-200 dark:bg-zinc-800'}`} />
                    )}
                  </div>
                  <p className={`text-sm ${done ? 'font-semibold' : 'text-zinc-400'}`}>{step}</p>
                </li>
              );
            })}
          </ol>
        )}
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.45 }}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="font-display mb-3 text-base font-bold">Customer</h2>
          <p className="font-semibold">{order.customer}</p>
          <p className="mt-2 flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
            <Mail size={14} /> {order.email}
          </p>
          <p className="mt-1.5 flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
            <MapPin size={14} /> {order.country}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="font-display mb-3 text-base font-bold">Items</h2>
          <p className="flex items-center gap-2 text-sm">
            <Package size={14} className="text-orange-500" />
            <span className="font-medium">{order.product}</span>
          </p>
          <p className="ml-6 mt-1 text-xs text-zinc-400">
            {order.category} · Qty {order.quantity}
          </p>
          <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <span className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
              <CreditCard size={14} /> Total
            </span>
            <span className="font-display text-xl font-bold text-orange-500">{fmtCurrency(order.amount)}</span>
          </div>
          <p className="mt-1 flex items-center justify-end gap-1.5 text-xs text-zinc-400">
            <CalendarDays size={12} /> Demo data
          </p>
        </div>
      </motion.section>
    </div>
  );
}
