'use client';

import { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  ORDERS,
  filterOrders,
  previousPeriodOrders,
  computeKpis,
  revenueOverTime,
  revenueByCategory,
  topProducts,
  weeklyRevenue,
} from '@/lib/data';
import { useFilters } from '@/components/FilterContext';
import { Filters } from '@/components/Filters';
import { KpiCard } from '@/components/KpiCard';
import { RevenueChart } from '@/components/RevenueChart';
import { CategoryChart } from '@/components/CategoryChart';
import { Weekly3DCard } from '@/components/Weekly3DCard';
import { TopProducts } from '@/components/TopProducts';
import { OrdersTable } from '@/components/OrdersTable';
import { SkeletonGate, DashboardSkeleton } from '@/components/Skeletons';

function Dashboard() {
  const filters = useFilters();

  const current = useMemo(() => filterOrders(ORDERS, filters), [filters]);
  const previous = useMemo(() => previousPeriodOrders(ORDERS, filters), [filters]);
  const kpis = useMemo(() => computeKpis(current, previous), [current, previous]);
  const series = useMemo(() => revenueOverTime(current, filters.range), [current, filters.range]);
  const byCategory = useMemo(() => revenueByCategory(current), [current]);
  const top = useMemo(() => topProducts(current), [current]);
  const weekly = useMemo(() => weeklyRevenue(filterOrders(ORDERS, { ...filters, range: '7d' })), [filters]);

  function resetFilters() {
    filters.setRange('30d');
    filters.setCategory('All');
    filters.setStatus('All');
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="relative -mx-4 -mt-6 px-4 pb-2 pt-8 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-3xl font-bold tracking-tight sm:text-4xl"
        >
          Sales <span className="text-orange-500">overview</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="mt-2 max-w-xl text-sm text-zinc-500 dark:text-zinc-400"
        >
          A storefront at a glance: revenue, orders and customers, filterable by period, category and
          status. All numbers are generated demo data.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="mt-5"
        >
          <Filters />
        </motion.div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi, i) => (
          <KpiCard key={kpi.label} kpi={kpi} index={i} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RevenueChart data={series} />
        </div>
        <CategoryChart data={byCategory} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-1">
          <Weekly3DCard values={weekly} />
        </div>
        <div className="xl:col-span-2">
          <TopProducts items={top} />
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.75, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <OrdersTable orders={current} onResetFilters={resetFilters} />
      </motion.div>
    </div>
  );
}

export default function Page() {
  return (
    <SkeletonGate skeleton={<DashboardSkeleton />}>
      <Dashboard />
    </SkeletonGate>
  );
}
