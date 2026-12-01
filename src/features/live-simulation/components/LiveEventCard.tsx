'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  PackageCheck,
  ShoppingBag,
  Truck,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import type { SimulationEvent, SimulationEventType } from '../types/simulation.types';

const EVENT_META: Record<
  SimulationEventType,
  {
    icon: React.ComponentType<{ size?: number; className?: string }>;
    badgeClass: string;
  }
> = {
  NEW_ORDER: {
    icon: ShoppingBag,
    badgeClass: 'bg-orange-500/12 text-orange-600 dark:text-orange-400',
  },
  PAYMENT_RECEIVED: {
    icon: CreditCard,
    badgeClass: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
  },
  ORDER_CANCELLED: {
    icon: XCircle,
    badgeClass: 'bg-red-500/12 text-red-600 dark:text-red-400',
  },
  NEW_CUSTOMER: {
    icon: UserPlus,
    badgeClass: 'bg-sky-500/12 text-sky-600 dark:text-sky-400',
  },
  STOCK_WARNING: {
    icon: AlertTriangle,
    badgeClass: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
  },
  ORDER_SHIPPED: {
    icon: Truck,
    badgeClass: 'bg-sky-500/12 text-sky-600 dark:text-sky-400',
  },
  ORDER_DELIVERED: {
    icon: PackageCheck,
    badgeClass: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
  },
};

function formatRelative(ts: number, nowMs: number, t: ReturnType<typeof useI18n>['t']): string {
  const diffSec = Math.max(0, Math.floor((nowMs - ts) / 1000));
  if (diffSec < 5) return t.liveSimulation.justNow;
  if (diffSec < 60) return t.liveSimulation.secondsAgo.replace('{n}', String(diffSec));
  const mins = Math.floor(diffSec / 60);
  return t.liveSimulation.minutesAgo.replace('{n}', String(mins));
}

export function LiveEventCard({ event, nowMs }: { event: SimulationEvent; nowMs: number }) {
  const { t, locale } = useI18n();
  const meta = EVENT_META[event.type];
  const Icon = meta.icon;

  const targetHref = event.relatedOrderId
    ? `/orders/${event.relatedOrderId}`
    : event.relatedProductSku
      ? `/products?q=${encodeURIComponent(event.relatedProductSku)}`
      : event.relatedCustomerId
        ? `/customers?select=${encodeURIComponent(event.relatedCustomerId)}`
        : null;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.22 }}
      className="flex items-start gap-3 rounded-2xl border border-zinc-200/80 bg-zinc-50/80 p-3 text-xs transition-colors hover:border-orange-500/40 dark:border-zinc-800 dark:bg-zinc-950/70"
    >
      <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${meta.badgeClass}`}>
        <Icon size={15} />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="font-semibold text-zinc-900 dark:text-zinc-100">
            {locale === 'ar' ? event.titleAr : event.titleEn}
          </p>
          <span className="shrink-0 text-[10px] font-medium text-zinc-400">
            {formatRelative(event.timestamp, nowMs, t)}
          </span>
        </div>

        <p className="mt-0.5 leading-relaxed text-zinc-500 dark:text-zinc-400">
          {locale === 'ar' ? event.descriptionAr : event.descriptionEn}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}>
            <CheckCircle2 size={10} />
            {t.liveSimulation.eventTypes[event.type]}
          </span>
          {targetHref && (
            <Link
              href={targetHref}
              className="font-mono text-[10px] font-semibold text-orange-500 hover:underline"
            >
              {event.relatedOrderId ?? event.relatedProductSku ?? event.relatedCustomerId}
            </Link>
          )}
        </div>
      </div>
    </motion.div>
  );
}
