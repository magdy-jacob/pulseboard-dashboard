'use client';

import { motion } from 'motion/react';
import { BarChart3, Box, Cpu, Database, Kanban, TrendingUp } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

const TARGET_ICONS = [TrendingUp, BarChart3, Box, Kanban];

export function AnimatedBeamFlow() {
  const { t } = useI18n();
  const paths = [
    'M 360 130 C 460 130, 480 42, 590 42',
    'M 360 130 C 460 130, 480 100, 590 100',
    'M 360 130 C 460 130, 480 160, 590 160',
    'M 360 130 C 460 130, 480 218, 590 218',
  ];

  return (
    <section id="architecture" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-orange-500">
          {t.landing.archEyebrow}
        </p>
        <h2 className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          {t.landing.archTitleStart}{' '}
          <span className="text-orange-500">{t.landing.archTitleAccent}</span>
        </h2>
        <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400 sm:text-base">
          {t.landing.archDesc}
        </p>
      </div>

      <div className="peak-surface relative mt-10 rounded-3xl border border-zinc-200 bg-white/80 p-6 shadow-xl shadow-zinc-950/5 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/70 sm:p-10">
        {/* Desktop Animated Beam Diagram */}
        <div className="relative hidden md:block" dir="ltr">
          <svg
            viewBox="0 0 800 260"
            className="pointer-events-none h-64 w-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="beamOrange" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f97316" stopOpacity="0" />
                <stop offset="50%" stopColor="#fb923c" stopOpacity="1" />
                <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Left source -> hub path */}
            <path d="M 155 130 L 305 130" stroke="currentColor" strokeWidth="2" className="text-zinc-200 dark:text-zinc-800" fill="none" />
            <motion.path
              d="M 155 130 L 305 130"
              stroke="url(#beamOrange)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="36 120"
              fill="none"
              animate={{ strokeDashoffset: [156, 0] }}
              transition={{ duration: 2.1, repeat: Infinity, ease: 'linear' }}
            />

            {/* Hub -> 4 target paths */}
            {paths.map((d, idx) => (
              <g key={d}>
                <path d={d} stroke="currentColor" strokeWidth="2" className="text-zinc-200 dark:text-zinc-800" fill="none" />
                <motion.path
                  d={d}
                  stroke="url(#beamOrange)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="44 190"
                  fill="none"
                  animate={{ strokeDashoffset: [234, 0] }}
                  transition={{ duration: 2.4, delay: idx * 0.28, repeat: Infinity, ease: 'linear' }}
                />
              </g>
            ))}
          </svg>

          {/* Overlaid interactive nodes */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-4">
            {/* Source Node */}
            <div className="pointer-events-auto flex w-44 items-center gap-3 rounded-2xl border border-zinc-200 bg-white px-4 py-3.5 shadow-md dark:border-zinc-800 dark:bg-zinc-950">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-500/12 text-orange-500">
                <Database size={17} />
              </span>
              <span className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
                {t.landing.archSource}
              </span>
            </div>

            {/* Hub Node */}
            <div className="pointer-events-auto relative flex items-center gap-2.5 rounded-2xl border border-orange-500/40 bg-orange-500 px-5 py-4 text-white shadow-xl shadow-orange-500/30">
              <Cpu size={18} />
              <span className="font-display text-sm font-bold">{t.landing.archCore}</span>
            </div>

            {/* 4 Target Nodes */}
            <div className="pointer-events-auto flex w-60 flex-col gap-2.5">
              {t.landing.archTargets.map((target, idx) => {
                const Icon = TARGET_ICONS[idx] ?? TrendingUp;
                return (
                  <div
                    key={target}
                    className="flex items-center gap-2.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    <Icon size={15} className="shrink-0 text-orange-500" />
                    <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">{target}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Mobile Stack Flow */}
        <div className="flex flex-col gap-3 md:hidden">
          <div className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
            <Database size={18} className="text-orange-500" />
            <span className="text-sm font-bold">{t.landing.archSource}</span>
          </div>
          <div className="mx-auto h-5 w-0.5 bg-gradient-to-b from-orange-500 to-orange-500/20" />
          <div className="flex items-center justify-center gap-2 rounded-2xl bg-orange-500 p-3.5 text-white shadow-lg shadow-orange-500/25">
            <Cpu size={18} />
            <span className="font-display text-sm font-bold">{t.landing.archCore}</span>
          </div>
          <div className="mx-auto h-5 w-0.5 bg-gradient-to-b from-orange-500 to-orange-500/20" />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {t.landing.archTargets.map((target, idx) => {
              const Icon = TARGET_ICONS[idx] ?? TrendingUp;
              return (
                <div
                  key={target}
                  className="flex items-center gap-2.5 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <Icon size={15} className="text-orange-500" />
                  <span className="text-xs font-semibold">{target}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
