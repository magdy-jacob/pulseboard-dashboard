'use client';

import { useMemo } from 'react';
import { motion } from 'motion/react';
import { filterOrders } from '@/lib/analytics';
import { useI18n } from '@/lib/i18n';
import { useWorkspace } from '@/components/WorkspaceContext';
import { useFilters } from '@/components/FilterContext';
import { Filters } from '@/components/Filters';
import { OrdersTable } from '@/components/OrdersTable';

export default function OrdersPage() {
  const filters = useFilters();
  const { orders } = useWorkspace();
  const { t } = useI18n();
  const current = useMemo(() => filterOrders(orders, filters), [orders, filters]);

  return (
    <div className="flex flex-col gap-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          <span className="text-orange-500">{t.orders.pageTitle}</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-500 dark:text-zinc-400">
          {t.orders.pageSubtitle}
        </p>
      </motion.div>
      <Filters />
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <OrdersTable orders={current} onResetFilters={filters.resetFilters} />
      </motion.div>
    </div>
  );
}
