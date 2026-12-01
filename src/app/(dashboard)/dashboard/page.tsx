'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import {
  computeKpis,
  computeStorePerformanceScore,
  filterOrders,
  previousPeriodOrders,
  revenueByCategory,
  topProducts,
  weeklyRevenue,
} from '@/lib/analytics';
import { useI18n } from '@/lib/i18n';
import { useWorkspace } from '@/components/WorkspaceContext';
import { useFilters } from '@/components/FilterContext';
import { Filters } from '@/components/Filters';
import { KpiCard } from '@/components/KpiCard';
import { StoreScoreCard } from '@/components/StoreScoreCard';
import { RevenueChart } from '@/components/RevenueChart';
import { CategoryChart } from '@/components/CategoryChart';
import { ChannelPaymentCharts } from '@/components/ChannelPaymentCharts';
import { FernlyWorkspace } from '@/components/FernlyWorkspace';
import { Weekly3DCard } from '@/components/Weekly3DCard';
import { TopProducts } from '@/components/TopProducts';
import { OrdersTable } from '@/components/OrdersTable';
import { SkeletonGate, DashboardSkeleton } from '@/components/Skeletons';
import { SimulationControl } from '@/features/live-simulation/components/SimulationControl';
import { ActivityFeed } from '@/features/live-simulation/components/ActivityFeed';

function DashboardContent() {
  const filters = useFilters();
  const { orders } = useWorkspace();
  const { t, locale } = useI18n();

  const current = useMemo(() => filterOrders(orders, filters), [orders, filters]);
  const previous = useMemo(() => previousPeriodOrders(orders, filters), [orders, filters]);
  const kpis = useMemo(
    () => computeKpis(current, previous, filters, orders, locale),
    [current, previous, filters, orders, locale],
  );
  const storeScore = useMemo(
    () => computeStorePerformanceScore(kpis, locale),
    [kpis, locale],
  );
  const byCategory = useMemo(() => revenueByCategory(current), [current]);
  const top = useMemo(() => topProducts(current), [current]);
  const weekly = useMemo(
    () => weeklyRevenue(filterOrders(orders, { ...filters, range: '7d' })),
    [orders, filters],
  );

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

      {/* Live Store Simulation Control Panel */}
      <SimulationControl />

      {/* 6 Peak-styled KPI Sparkline Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((kpi, i) => (
          <KpiCard key={kpi.label} kpi={kpi} index={i} />
        ))}
      </div>

      {/* Explainable Store Performance Score (0-100) */}
      <StoreScoreCard score={storeScore} />

      {/* Revenue/Orders Over Time (Daily/Weekly/Monthly) + Category Chart */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RevenueChart orders={current} filters={filters} />
        </div>
        <CategoryChart data={byCategory} />
      </div>

      {/* Live Activity Feed + Payment/Channel Breakdown */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-1">
          <ActivityFeed />
        </div>
        <div className="xl:col-span-2">
          <ChannelPaymentCharts orders={current} />
        </div>
      </div>

      {/* Fernly Project Dashboard Bento Workspace */}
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
        transition={{ delay: 0.55, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <OrdersTable orders={current} onResetFilters={filters.resetFilters} />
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
