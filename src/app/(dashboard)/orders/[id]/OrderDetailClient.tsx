'use client';

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { motion } from 'motion/react';
import { ArrowLeft, CalendarDays, CreditCard, Mail, MapPin, Package, Share2 } from 'lucide-react';
import { fmtCountry, fmtCurrency, fmtDate, fmtNumber } from '@/lib/data';
import type { OrderStatus } from '@/lib/types';
import { useI18n } from '@/lib/i18n';
import { useWorkspace } from '@/components/WorkspaceContext';
import { StatusBadge } from '@/components/OrdersTable';

const TIMELINE: Record<OrderStatus, number> = {
  Processing: 1,
  Shipped: 2,
  Delivered: 3,
  Cancelled: 1,
};

export default function OrderDetailClient({ id }: { id: string }) {
  const { t, locale } = useI18n();
  const { orders } = useWorkspace();
  const order = orders.find((o) => o.id === id);
  if (!order) notFound();

  const reached = order.status === 'Cancelled' ? 1 : TIMELINE[order.status] + 1;
  const steps = t.orderDetail.steps;

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <Link
          href="/orders"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-orange-500 dark:text-zinc-400"
        >
          <ArrowLeft size={15} className="rtl:rotate-180" /> {t.orderDetail.back}
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl font-bold tracking-tight">{order.id}</h1>
          <StatusBadge status={order.status} />
        </div>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          {t.orderDetail.placedOn} {fmtDate(order.date, locale)}
        </p>
      </motion.div>

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.45 }}
        className="peak-surface rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 className="font-display mb-4 text-base font-bold">{t.orderDetail.statusTitle}</h2>
        {order.status === 'Cancelled' ? (
          <p className="text-sm text-red-500">{t.orderDetail.cancelledMsg}</p>
        ) : (
          <ol className="flex flex-col gap-0">
            {steps.map((step, i) => {
              const done = i < reached;
              const last = i === steps.length - 1;
              return (
                <li key={step} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <motion.span
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.2 + i * 0.1 }}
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
        <div className="peak-surface rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="font-display mb-3 text-base font-bold">{t.orderDetail.customerTitle}</h2>
          <Link
            href={`/customers?select=${encodeURIComponent(order.customerId)}`}
            className="font-semibold text-zinc-900 hover:text-orange-500 dark:text-zinc-100"
          >
            {order.customer}
          </Link>
          <p className="mt-2 flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
            <Mail size={14} className="shrink-0" /> {order.email}
          </p>
          <p className="mt-1.5 flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
            <MapPin size={14} className="shrink-0" /> {fmtCountry(order.country, locale)}
          </p>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-zinc-100 pt-3 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2.5 py-1 dark:bg-zinc-800">
              <CreditCard size={12} className="text-orange-500" /> {t.payments[order.paymentMethod]}
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2.5 py-1 dark:bg-zinc-800">
              <Share2 size={12} className="text-orange-500" /> {t.channels[order.salesChannel]}
            </span>
          </div>
        </div>

        <div className="peak-surface rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="font-display mb-3 text-base font-bold">{t.orderDetail.itemsTitle}</h2>
          <ul className="space-y-2.5">
            {order.items.map((item, idx) => (
              <li key={`${item.sku}-${idx}`} className="flex items-start justify-between gap-2 text-sm">
                <div>
                  <p className="flex items-center gap-1.5 font-medium">
                    <Package size={13} className="shrink-0 text-orange-500" />
                    <span>{item.product}</span>
                  </p>
                  <p className="ms-5 text-xs text-zinc-400">
                    {item.sku} · {t.categories[item.category]} · {t.orderDetail.qty} {fmtNumber(item.quantity, locale)}
                  </p>
                </div>
                <span className="font-display font-semibold">{fmtCurrency(item.lineTotal, locale)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <span className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
              <CreditCard size={14} /> {t.orderDetail.total}
            </span>
            <span className="font-display text-xl font-bold text-orange-500">
              {fmtCurrency(order.amount, locale)}
            </span>
          </div>
          <p className="mt-1 flex items-center justify-end gap-1.5 text-xs text-zinc-400">
            <CalendarDays size={12} /> {t.orderDetail.demoTag}
          </p>
        </div>
      </motion.section>
    </div>
  );
}
