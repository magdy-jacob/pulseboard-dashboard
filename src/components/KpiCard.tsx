'use client';

import { useCallback } from 'react';
import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { AnimatedNumber } from './AnimatedNumber';
import { Kpi, fmtCurrency, fmtNumber } from '@/lib/data';

export function KpiCard({ kpi, index }: { kpi: Kpi; index: number }) {
  const onMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  }, []);

  const change = kpi.change;
  const up = change !== null && change > 0.5;
  const down = change !== null && change < -0.5;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.08 * index, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      onMouseMove={onMouseMove}
      className="spotlight-card rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <p className="text-sm text-zinc-500 dark:text-zinc-400">{kpi.label}</p>
      <p className="font-display mt-2 text-3xl font-bold tracking-tight">
        <AnimatedNumber value={kpi.value} format={kpi.format === 'currency' ? fmtCurrency : fmtNumber} />
      </p>
      <p
        className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
          up
            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
            : down
              ? 'bg-red-500/10 text-red-600 dark:text-red-400'
              : 'bg-zinc-500/10 text-zinc-500 dark:text-zinc-400'
        }`}
      >
        {up ? <TrendingUp size={13} /> : down ? <TrendingDown size={13} /> : <Minus size={13} />}
        {change === null ? 'No previous data' : `${change > 0 ? '+' : ''}${change.toFixed(1)}% vs previous period`}
      </p>
    </motion.div>
  );
}
