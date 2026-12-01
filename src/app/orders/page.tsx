'use client';

import { useMemo } from 'react';
import { motion } from 'motion/react';
import { ORDERS, filterOrders } from '@/lib/data';
import { useFilters } from '@/components/FilterContext';
import { Filters } from '@/components/Filters';
import { OrdersTable } from '@/components/OrdersTable';

export default function OrdersPage() {
  const filters = useFilters();
  const current = useMemo(() => filterOrders(ORDERS, filters), [filters]);

  function resetFilters() {
    filters.setRange('30d');
    filters.setCategory('All');
    filters.setStatus('All');
  }

  return (
    <div className="flex flex-col gap-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          <span className="text-orange-500">Orders</span>
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Every demo order in the selected period. Search, sort and page through them, or open one for
          the detail view.
        </p>
      </motion.div>
      <Filters />
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <OrdersTable orders={current} onResetFilters={resetFilters} />
      </motion.div>
    </div>
  );
}
