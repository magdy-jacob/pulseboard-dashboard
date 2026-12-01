'use client';

import { useCallback, useId, useState } from 'react';
import { motion } from 'motion/react';
import { Info, Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { AnimatedNumber } from './AnimatedNumber';
import { fmtCurrency, fmtNumber, fmtPercent } from '@/lib/data';
import type { Kpi } from '@/lib/types';
import { useI18n } from '@/lib/i18n';

export function KpiCard({ kpi, index }: { kpi: Kpi; index: number }) {
  const { t, locale } = useI18n();
  const gradId = useId();
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [showTip, setShowTip] = useState(false);

  const onMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  }, []);

  const change = kpi.change;
  const rawUp = change !== null && change > 0.3;
  const rawDown = change !== null && change < -0.3;
  const isPositive = kpi.invertTrend ? rawDown : rawUp;
  const isNegative = kpi.invertTrend ? rawUp : rawDown;

  const formatValue = useCallback(
    (v: number) => {
      if (kpi.format === 'currency') return fmtCurrency(v, locale);
      if (kpi.format === 'percent') return fmtPercent(v, locale, 1);
      return fmtNumber(v, locale);
    },
    [kpi.format, locale],
  );

  // Peak Chart sparkline geometry
  const width = 220;
  const height = 52;
  const padX = 6;
  const padY = 8;
  const points = kpi.sparkline;
  const values = points.map((p) => p.value);
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const span = Math.max(max - min, 1);

  const coords = points.map((p, idx) => {
    const x = padX + (idx / Math.max(points.length - 1, 1)) * (width - padX * 2);
    const y = height - padY - ((p.value - min) / span) * (height - padY * 2);
    return { x, y, ...p };
  });

  let peakIdx = 0;
  for (let i = 1; i < coords.length; i++) {
    if (coords[i].value > coords[peakIdx].value) peakIdx = i;
  }

  const linePath = coords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${height} L ${coords[0].x.toFixed(1)} ${height} Z`
      : '';

  const activePoint = hoverIdx !== null ? coords[hoverIdx] : coords[peakIdx];
  const tooltipText = t.dashboard.kpiTooltips[kpi.label];
  const isPointDiff = kpi.format === 'percent';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 * index, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -3 }}
      onMouseMove={onMouseMove}
      className="spotlight-card peak-surface group relative flex flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-sm transition-shadow hover:border-orange-500/40 hover:shadow-lg hover:shadow-orange-500/[0.06] dark:border-zinc-800 dark:bg-zinc-900 sm:p-5"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-orange-500/45 to-transparent opacity-60 transition-opacity group-hover:opacity-100"
      />

      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 sm:text-sm">
            {t.kpis[kpi.label]}
          </p>
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowTip((v) => !v)}
              onMouseEnter={() => setShowTip(true)}
              onMouseLeave={() => setShowTip(false)}
              aria-label={tooltipText}
              className="flex h-4 w-4 items-center justify-center rounded-full text-zinc-400 transition-colors hover:text-orange-500"
            >
              <Info size={12} />
            </button>
            {showTip && (
              <div className="absolute start-0 top-6 z-30 w-52 rounded-xl border border-zinc-200 bg-white p-2.5 text-[11px] leading-relaxed text-zinc-600 shadow-xl dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                {tooltipText}
              </div>
            )}
          </div>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
            isPositive
              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
              : isNegative
                ? 'bg-red-500/10 text-red-600 dark:text-red-400'
                : 'bg-zinc-500/10 text-zinc-500 dark:text-zinc-400'
          }`}
        >
          {rawUp ? <TrendingUp size={11} /> : rawDown ? <TrendingDown size={11} /> : <Minus size={11} />}
          {change === null
            ? '—'
            : `${change > 0 ? '+' : ''}${change.toFixed(1)}${isPointDiff ? 'pp' : '%'}`}
        </span>
      </div>

      <p className="font-display mt-2 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
        <AnimatedNumber value={kpi.value} format={formatValue} />
      </p>

      <div className="mt-3.5 rounded-xl border border-zinc-100 bg-zinc-50/80 p-2.5 dark:border-zinc-800/80 dark:bg-zinc-950/70">
        <div className="mb-1 flex items-center justify-between text-[11px]">
          <span className="truncate font-medium text-zinc-400 dark:text-zinc-500">
            {hoverIdx !== null ? activePoint?.label : `${t.dashboard.peakLabel}: ${activePoint?.label ?? ''}`}
          </span>
          <span className="font-display font-bold text-orange-500">
            {activePoint ? formatValue(activePoint.value) : '—'}
          </span>
        </div>

        <div className="relative h-12 w-full" dir="ltr">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-full w-full overflow-visible"
            onMouseLeave={() => setHoverIdx(null)}
          >
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f97316" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
              </linearGradient>
            </defs>

            {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}

            {linePath && (
              <motion.path
                key={`${kpi.label}-${kpi.value}`}
                d={linePath}
                fill="none"
                stroke="#f97316"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              />
            )}

            {activePoint && (
              <>
                <line
                  x1={activePoint.x}
                  x2={activePoint.x}
                  y1={padY / 2}
                  y2={height}
                  stroke="#f97316"
                  strokeOpacity="0.35"
                  strokeDasharray="2 2"
                />
                {hoverIdx === null && (
                  <motion.circle
                    cx={activePoint.x}
                    cy={activePoint.y}
                    r={6}
                    fill="#f97316"
                    animate={{ scale: [1, 1.5, 1], opacity: [0.4, 0, 0.4] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  />
                )}
                <circle
                  cx={activePoint.x}
                  cy={activePoint.y}
                  r={3.2}
                  fill="#f97316"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
              </>
            )}

            {coords.map((c, idx) => (
              <rect
                key={idx}
                x={Math.max(0, c.x - width / Math.max(coords.length * 2, 1))}
                y={0}
                width={width / Math.max(coords.length, 1)}
                height={height}
                fill="transparent"
                className="cursor-crosshair"
                onMouseEnter={() => setHoverIdx(idx)}
              />
            ))}
          </svg>
        </div>

        <p className="mt-1 truncate text-[11px] text-zinc-400 dark:text-zinc-500">
          {change === null
            ? t.dashboard.noPreviousData
            : `${t.dashboard.noPreviousData ? '' : ''}${formatValue(kpi.previousValue)} (${
                change > 0 ? '+' : ''
              }${change.toFixed(1)}${isPointDiff ? ` ${t.dashboard.ppVsPrevious}` : `% ${t.dashboard.vsPrevious}`})`}
        </p>
      </div>
    </motion.div>
  );
}
