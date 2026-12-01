'use client';

import { motion } from 'motion/react';
import { CreditCard, Share2 } from 'lucide-react';
import { fmtCurrency, fmtNumber } from '@/lib/data';
import { revenueByPaymentMethod, revenueBySalesChannel } from '@/lib/analytics';
import type { Order } from '@/lib/types';
import { useI18n } from '@/lib/i18n';

export function ChannelPaymentCharts({ orders }: { orders: Order[] }) {
  const { t, locale } = useI18n();
  const payments = revenueByPaymentMethod(orders);
  const channels = revenueBySalesChannel(orders);
  const maxPay = Math.max(...payments.map((p) => p.revenue), 1);
  const maxCh = Math.max(...channels.map((c) => c.revenue), 1);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.45 }}
        className="peak-surface relative rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-base font-bold">{t.dashboard.revenueByPayment}</h2>
          <CreditCard size={16} className="text-orange-500" />
        </div>
        <div className="flex flex-col gap-3.5">
          {payments.map((item) => (
            <div key={item.method}>
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-medium text-zinc-700 dark:text-zinc-200">
                  {t.payments[item.method]}
                </span>
                <span className="font-display text-xs font-bold">
                  {fmtCurrency(item.revenue, locale)}{' '}
                  <span className="font-normal text-zinc-400">({fmtNumber(item.orders, locale)})</span>
                </span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(item.revenue / maxPay) * 100}%` }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-orange-600 to-orange-400"
                />
              </div>
            </div>
          ))}
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.44, duration: 0.45 }}
        className="peak-surface relative rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-base font-bold">{t.dashboard.revenueByChannel}</h2>
          <Share2 size={16} className="text-orange-500" />
        </div>
        <div className="flex flex-col gap-3.5">
          {channels.map((item) => (
            <div key={item.channel}>
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-medium text-zinc-700 dark:text-zinc-200">
                  {t.channels[item.channel]}
                </span>
                <span className="font-display text-xs font-bold">
                  {fmtCurrency(item.revenue, locale)}{' '}
                  <span className="font-normal text-zinc-400">({fmtNumber(item.orders, locale)})</span>
                </span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(item.revenue / maxCh) * 100}%` }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400"
                />
              </div>
            </div>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
