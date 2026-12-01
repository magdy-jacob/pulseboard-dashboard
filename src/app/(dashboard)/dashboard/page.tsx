'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowLeft, Sparkles } from 'lucide-react';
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
import { useI18n } from '@/lib/i18n';
import { useFilters } from '@/components/FilterContext';
import { Filters } from '@/components/Filters';
import { KpiCard } from '@/components/KpiCard';
import { RevenueChart } from '@/components/RevenueChart';
import { CategoryChart } from '@/components/CategoryChart';
import { FernlyWorkspace } from '@/components/FernlyWorkspace';
import { Weekly3DCard } from '@/components/Weekly3DCard';
import { TopProducts } from '@/components/TopProducts';
import { OrdersTable } from '@/components/OrdersTable';
import { SkeletonGate, DashboardSkeleton } from '@/components/Skeletons';

function DashboardContent() {
  const filters = useFilters();
  const { t, locale } = useI18n();

  const current = useMemo(() => filterOrders(ORDERS, filters), [filters]);
  const previous = useMemo(() => previousPeriodOrders(ORDERS, filters), [filters]);
  const kpis = useMemo(
    () => computeKpis(current, previous, filters.range, locale),
    [current, previous, filters.range, locale],
  );
  const series = useMemo(
    () => revenueOverTime(current, filters.range, locale),
    [current, filters.range, locale],
  );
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
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/25 bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-500">
            <Sparkles size={12} />
            {t.dashboard.eyebrow}
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-zinc-600 transition-colors hover:border-orange-500/40 hover:text-orange-500 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300"
          >
            <ArrowLeft size={13} className="rtl:rotate-180" />
            {t.dashboard.backToIntro}
          </Link>
        </div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="font-display relative mt-3 text-3xl font-bold tracking-tight sm:text-4xl"
        >
          {t.dashboard.titleStart} <span className="text-orange-500">{t.dashboard.titleAccent}</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.45 }}
          className="relative mt-2 max-w-2xl text-sm text-zinc-500 dark:text-zinc-400"
        >
          {t.dashboard.subtitle}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16, duration: 0.45 }}
          className="relative mt-5"
        >
          <Filters />
        </motion.div>
      </div>

      {/* Peak Chart styled KPI Sparkline Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi, i) => (
          <KpiCard key={kpi.label} kpi={kpi} index={i} />
        ))}
      </div>

      {/* Primary Charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RevenueChart data={series} />
        </div>
        <CategoryChart data={byCategory} />
      </div>

      {/* Fernly Project Dashboard Bento Workspace (Overview, Drag-and-Drop Kanban, Sliding Calendar, Live Controls) */}
      <FernlyWorkspace orders={current} />

      {/* 3D Weekly Scene + Top Products */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-1">
          <Weekly3DCard values={weekly} />
        </div>
        <div className="xl:col-span-2">
          <TopProducts items={top} />
        </div>
      </div>

      {/* Orders Table */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.65, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <OrdersTable orders={current} onResetFilters={resetFilters} />
      </motion.div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <SkeletonGate skeleton={<DashboardSkeleton />}>
      <DashboardContent />
    </SkeletonGate>
  );
}
