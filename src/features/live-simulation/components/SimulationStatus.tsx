'use client';

import { Activity } from 'lucide-react';
import { fmtCurrency, fmtNumber } from '@/lib/data';
import { useI18n } from '@/lib/i18n';
import { useStoreSimulation } from '../hooks/useStoreSimulation';

function formatElapsed(sec: number): string {
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function SimulationStatus({ compact = false }: { compact?: boolean }) {
  const { t, locale } = useI18n();
  const { simulation } = useStoreSimulation();
  const { status, metrics } = simulation;

  const badgeLabel =
    status === 'running'
      ? t.liveSimulation.badgeRunning
      : status === 'paused'
        ? t.liveSimulation.badgePaused
        : t.liveSimulation.badgeIdle;

  const badgeStyle =
    status === 'running'
      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
      : status === 'paused'
        ? 'border-amber-500/35 bg-amber-500/10 text-amber-600 dark:text-amber-400'
        : 'border-zinc-300 bg-zinc-100 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-300';

  if (compact) {
    return (
      <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-bold ${badgeStyle}`}>
        <span className="relative flex h-2 w-2">
          {status === 'running' && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
          )}
          <span
            className={`relative inline-flex h-2 w-2 rounded-full ${
              status === 'running'
                ? 'bg-emerald-500'
                : status === 'paused'
                  ? 'bg-amber-500'
                  : 'bg-zinc-400'
            }`}
          />
        </span>
        <span>{badgeLabel}</span>
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold ${badgeStyle}`}>
          <span className="relative flex h-2 w-2">
            {status === 'running' && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
            )}
            <span
              className={`relative inline-flex h-2 w-2 rounded-full ${
                status === 'running'
                  ? 'bg-emerald-500'
                  : status === 'paused'
                    ? 'bg-amber-500'
                    : 'bg-zinc-400'
              }`}
            />
          </span>
          <span>{badgeLabel}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
          <Activity size={12} className="text-orange-500" />
          {t.liveSimulation.disclaimer}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs">
        <div>
          <span className="text-zinc-400">{t.liveSimulation.metrics.elapsed}: </span>
          <span className="font-mono font-bold text-zinc-800 dark:text-zinc-200">
            {formatElapsed(metrics.elapsedSeconds)}
          </span>
        </div>
        <div>
          <span className="text-zinc-400">{t.liveSimulation.metrics.events}: </span>
          <span className="font-display font-bold text-zinc-800 dark:text-zinc-200">
            {fmtNumber(metrics.eventsGenerated, locale)}
          </span>
        </div>
        <div>
          <span className="text-zinc-400">{t.liveSimulation.metrics.orders}: </span>
          <span className="font-display font-bold text-orange-500">
            {fmtNumber(metrics.ordersGenerated, locale)}
          </span>
        </div>
        <div>
          <span className="text-zinc-400">{t.liveSimulation.metrics.revenue}: </span>
          <span className="font-display font-bold text-emerald-500">
            {fmtCurrency(metrics.revenueGenerated, locale)}
          </span>
        </div>
      </div>
    </div>
  );
}
