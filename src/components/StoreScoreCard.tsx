'use client';

import { motion } from 'motion/react';
import { Award, CheckCircle2 } from 'lucide-react';
import type { StorePerformanceScore } from '@/lib/types';
import { useI18n } from '@/lib/i18n';
import { fmtNumber } from '@/lib/data';

export function StoreScoreCard({ score }: { score: StorePerformanceScore }) {
  const { t, locale } = useI18n();
  const radius = 44;
  const circumference = 2 * Math.PI * radius;

  const gradeColor =
    score.grade === 'A'
      ? 'text-emerald-500 bg-emerald-500/10 border-emerald-500/30'
      : score.grade === 'B'
        ? 'text-orange-500 bg-orange-500/10 border-orange-500/30'
        : score.grade === 'C'
          ? 'text-amber-500 bg-amber-500/10 border-amber-500/30'
          : 'text-red-500 bg-red-500/10 border-red-500/30';

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="peak-surface relative rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-6"
    >
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* Radial Overall Score */}
        <div className="flex items-center gap-5 lg:col-span-4">
          <div className="relative flex h-28 w-28 shrink-0 items-center justify-center" dir="ltr">
            <svg viewBox="0 0 104 104" className="h-full w-full -rotate-90">
              <circle
                cx="52"
                cy="52"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-zinc-100 dark:text-zinc-800"
              />
              <motion.circle
                cx="52"
                cy="52"
                r={radius}
                fill="none"
                stroke="#f97316"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: circumference * (1 - score.overall / 100) }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>
            <div className="absolute text-center">
              <span className="font-display text-2xl font-bold">{fmtNumber(score.overall, locale)}</span>
              <span className="block text-[10px] font-semibold text-zinc-400">
                {t.dashboard.storeScore.outOf}
              </span>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <Award size={16} className="text-orange-500" />
              <h2 className="font-display text-base font-bold sm:text-lg">
                {t.dashboard.storeScore.title}
              </h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              {t.dashboard.storeScore.subtitle}
            </p>
            <span className={`mt-2.5 inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${gradeColor}`}>
              {t.dashboard.storeScore.grade} {score.grade}
            </span>
          </div>
        </div>

        {/* Weighted Dimension Bars */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-5">
          {score.dimensions.map((d) => (
            <div
              key={d.key}
              className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-3 dark:border-zinc-800/80 dark:bg-zinc-950/60"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-zinc-700 dark:text-zinc-200">
                  {t.dashboard.storeScore.dimensions[d.key]}
                </span>
                <span className="font-display font-bold text-orange-500">
                  {fmtNumber(d.score, locale)}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${d.score}%` }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-orange-500"
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[10px] text-zinc-400">
                <span>
                  {d.actualLabel} / {t.dashboard.storeScore.target} {d.targetLabel}
                </span>
                <span>
                  {t.dashboard.storeScore.weight} {Math.round(d.weight * 100)}%
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Improvement Opportunities */}
        <div className="rounded-2xl border border-orange-500/20 bg-orange-500/[0.04] p-4 lg:col-span-3">
          <p className="text-xs font-bold uppercase tracking-wider text-orange-500">
            {t.dashboard.storeScore.opportunitiesTitle}
          </p>
          <ul className="mt-2.5 flex flex-col gap-2">
            {score.opportunities.map((opp) => (
              <li key={opp} className="flex items-start gap-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-orange-500" />
                <span>{opp}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.section>
  );
}
