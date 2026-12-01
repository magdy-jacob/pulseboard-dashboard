"use client";

import { useCallback, useId, useState } from "react";
import { motion } from "motion/react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { AnimatedNumber } from "./AnimatedNumber";
import { Kpi, fmtCurrency, fmtNumber } from "@/lib/data";
import { useI18n } from "@/lib/i18n";

export function KpiCard({ kpi, index }: { kpi: Kpi; index: number }) {
  const { t, locale } = useI18n();
  const gradId = useId();
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const onMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
  }, []);

  const change = kpi.change;
  const up = change !== null && change > 0.5;
  const down = change !== null && change < -0.5;

  const formatValue = useCallback(
    (v: number) =>
      kpi.format === "currency" ? fmtCurrency(v, locale) : fmtNumber(v, locale),
    [kpi.format, locale],
  );

  // Peak Chart sparkline geometry
  const width = 220;
  const height = 56;
  const padX = 6;
  const padY = 8;
  const points = kpi.sparkline;
  const values = points.map((p) => p.value);
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const span = Math.max(max - min, 1);

  const coords = points.map((p, idx) => {
    const x =
      padX + (idx / Math.max(points.length - 1, 1)) * (width - padX * 2);
    const y = height - padY - ((p.value - min) / span) * (height - padY * 2);
    return { x, y, ...p };
  });

  // Find peak index (highest value)
  let peakIdx = 0;
  for (let i = 1; i < coords.length; i++) {
    if (coords[i].value > coords[peakIdx].value) peakIdx = i;
  }

  const linePath = coords
    .map(
      (c, idx) =>
        `${idx === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`,
    )
    .join(" ");
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${height} L ${coords[0].x.toFixed(1)} ${height} Z`
      : "";

  const activePoint = hoverIdx !== null ? coords[hoverIdx] : coords[peakIdx];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: 0.08 * index,
        duration: 0.5,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -4 }}
      onMouseMove={onMouseMove}
      className="spotlight-card peak-surface group flex flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-sm transition-shadow hover:border-orange-500/40 hover:shadow-lg hover:shadow-orange-500/[0.06] dark:border-zinc-800 dark:bg-zinc-900"
    >
      {/* Top highlight edge shimmer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-orange-500/45 to-transparent opacity-60 transition-opacity group-hover:opacity-100"
      />

      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          {t.kpis[kpi.label]}
        </p>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
            up
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              : down
                ? "bg-red-500/10 text-red-600 dark:text-red-400"
                : "bg-zinc-500/10 text-zinc-500 dark:text-zinc-400"
          }`}
        >
          {up ? (
            <TrendingUp size={12} />
          ) : down ? (
            <TrendingDown size={12} />
          ) : (
            <Minus size={12} />
          )}
          {change === null
            ? "—"
            : `${change > 0 ? "+" : ""}${change.toFixed(1)}%`}
        </span>
      </div>

      <p className="font-display mt-2 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
        <AnimatedNumber value={kpi.value} format={formatValue} />
      </p>

      {/* Peak Chart SVG sparkline with self-drawing curve, pulsing peak dot & hover inspection */}
      <div className="mt-4 rounded-xl border border-zinc-100 bg-zinc-50/80 p-2.5 dark:border-zinc-800/80 dark:bg-zinc-950/70">
        <div className="mb-1 flex items-center justify-between text-[11px]">
          <span className="font-medium text-zinc-400 dark:text-zinc-500">
            {hoverIdx !== null
              ? activePoint?.label
              : `${t.dashboard.peakLabel}: ${activePoint?.label ?? ""}`}
          </span>
          <span className="font-display font-bold text-orange-500">
            {activePoint ? formatValue(activePoint.value) : "—"}
          </span>
        </div>

        <div className="relative h-14 w-full" dir="ltr">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-full w-full overflow-visible"
            onMouseLeave={() => setHoverIdx(null)}
          >
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f97316" stopOpacity="0.32" />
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
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              />
            )}

            {/* Hover crosshair & active point */}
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
                    animate={{ scale: [1, 1.55, 1], opacity: [0.4, 0, 0.4] }}
                    transition={{
                      duration: 2.2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                )}
                <circle
                  cx={activePoint.x}
                  cy={activePoint.y}
                  r={3.5}
                  fill="#f97316"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
              </>
            )}

            {/* Invisible interactive hit zones */}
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

        <p className="mt-1.5 text-[11px] text-zinc-400 dark:text-zinc-500">
          {change === null
            ? t.dashboard.noPreviousData
            : `${change > 0 ? "+" : ""}${change.toFixed(1)}% ${t.dashboard.vsPrevious}`}
        </p>
      </div>
    </motion.div>
  );
}
