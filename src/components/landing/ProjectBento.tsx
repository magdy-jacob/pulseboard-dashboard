'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowUpRight, Box, Calendar, Check, Globe2, Kanban, TrendingUp } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

const MINI_SPARK = [18, 28, 24, 42, 39, 58, 72, 64, 94, 83];
const MINI_BARS = [42, 68, 54, 88, 62, 76, 95];

export function ProjectBento() {
  const { t, toggleLocale, locale } = useI18n();
  const [kanbanActive, setKanbanActive] = useState(1);

  const onSpotMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  }, []);

  const cards = t.landing.bentoCards;

  return (
    <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-orange-500">
          {t.landing.bentoEyebrow}
        </p>
        <h2 className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          {t.landing.bentoTitleStart}{' '}
          <span className="text-orange-500">{t.landing.bentoTitleAccent}</span>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400 sm:text-base">
          {t.landing.bentoDesc}
        </p>
      </div>

      {/* 5-tile 21st.dev Asymmetric Bento Grid */}
      <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-6">
        {/* Tile 1: Peak Chart Preview (3 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.45 }}
          onMouseMove={onSpotMove}
          className="spotlight-card peak-surface flex flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 md:col-span-3"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-500">
                <TrendingUp size={13} />
                {cards.peak.tag}
              </span>
              <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                {cards.peak.sampleBadge}
              </span>
            </div>
            <h3 className="font-display mt-4 text-xl font-bold">{cards.peak.title}</h3>
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">{cards.peak.desc}</p>
          </div>

          <div className="mt-6 rounded-2xl border border-zinc-200/80 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950" dir="ltr">
            <div className="mb-2 flex items-baseline justify-between">
              <span className="font-display text-2xl font-bold">{cards.peak.sampleMetric}</span>
              <span className="text-[11px] font-semibold text-orange-500">Peak · Day 9</span>
            </div>
            <svg viewBox="0 0 280 72" className="h-20 w-full overflow-visible">
              <defs>
                <linearGradient id="bentoPeakFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f97316" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M 8 58 L 38 48 L 68 52 L 98 34 L 128 38 L 158 22 L 188 15 L 218 20 L 248 6 L 272 14 L 272 70 L 8 70 Z"
                fill="url(#bentoPeakFill)"
              />
              <motion.path
                d="M 8 58 L 38 48 L 68 52 L 98 34 L 128 38 L 158 22 L 188 15 L 218 20 L 248 6 L 272 14"
                fill="none"
                stroke="#f97316"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              />
              <circle cx="248" cy="6" r="7" fill="#f97316" fillOpacity="0.22" />
              <circle cx="248" cy="6" r="3.5" fill="#f97316" stroke="#fff" strokeWidth="1.5" />
            </svg>
            <div className="mt-1 flex justify-between text-[10px] text-zinc-400">
              {MINI_SPARK.map((_, idx) => (
                <span key={idx}>D{idx + 1}</span>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Tile 2: Fernly Bento Workspace Preview (3 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ delay: 0.08, duration: 0.45 }}
          onMouseMove={onSpotMove}
          className="spotlight-card peak-surface flex flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 md:col-span-3"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-500">
              <Kanban size={13} />
              {cards.fernly.tag}
            </span>
            <h3 className="font-display mt-4 text-xl font-bold">{cards.fernly.title}</h3>
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">{cards.fernly.desc}</p>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-2.5">
            {cards.fernly.columns.map((col, idx) => {
              const active = kanbanActive === idx;
              return (
                <button
                  key={col}
                  type="button"
                  onClick={() => setKanbanActive(idx)}
                  className={`rounded-2xl border p-3 text-start transition-all ${
                    active
                      ? 'border-orange-500/50 bg-orange-500/[0.08]'
                      : 'border-zinc-200/80 bg-zinc-50 hover:border-orange-500/30 dark:border-zinc-800 dark:bg-zinc-950'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className={active ? 'text-orange-500' : 'text-zinc-600 dark:text-zinc-300'}>{col}</span>
                    <Calendar size={11} className="text-zinc-400" />
                  </div>
                  <div className="mt-2.5 space-y-1.5">
                    <div className="h-2 w-full rounded-full bg-zinc-200 dark:bg-zinc-800" />
                    <div className={`h-2 w-2/3 rounded-full ${active ? 'bg-orange-500/70' : 'bg-zinc-200 dark:bg-zinc-800'}`} />
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Tile 3: Three.js 3D Bars (2 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ delay: 0.14, duration: 0.45 }}
          onMouseMove={onSpotMove}
          className="spotlight-card flex flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 md:col-span-2"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-500">
              <Box size={13} />
              {cards.threeD.tag}
            </span>
            <h3 className="font-display mt-4 text-lg font-bold">{cards.threeD.title}</h3>
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">{cards.threeD.desc}</p>
          </div>

          <div className="mt-6 flex h-28 items-end justify-between gap-1.5 rounded-2xl border border-zinc-200/80 bg-zinc-50 px-4 pb-3 pt-5 dark:border-zinc-800 dark:bg-zinc-950" dir="ltr">
            {MINI_BARS.map((h, idx) => (
              <motion.div
                key={idx}
                initial={{ height: '16%' }}
                whileInView={{ height: `${h}%` }}
                viewport={{ once: true }}
                transition={{ delay: 0.05 * idx, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="w-full rounded-t-md bg-gradient-to-t from-orange-600 to-orange-400 shadow-sm shadow-orange-500/20"
              />
            ))}
          </div>
        </motion.div>

        {/* Tile 4: Bilingual RTL / LTR Switcher (2 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ delay: 0.2, duration: 0.45 }}
          onMouseMove={onSpotMove}
          className="spotlight-card flex flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 md:col-span-2"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-500">
              <Globe2 size={13} />
              {cards.bilingual.tag}
            </span>
            <h3 className="font-display mt-4 text-lg font-bold">{cards.bilingual.title}</h3>
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">{cards.bilingual.desc}</p>
          </div>

          <button
            type="button"
            onClick={toggleLocale}
            className="mt-6 flex items-center justify-between rounded-2xl border border-orange-500/30 bg-orange-500/10 px-4 py-3 text-xs font-semibold text-orange-600 transition-colors hover:bg-orange-500 hover:text-white dark:text-orange-400 dark:hover:text-white"
          >
            <span>{cards.bilingual.cta}</span>
            <span className="rounded-lg bg-white/80 px-2 py-1 font-mono text-[11px] text-zinc-900 dark:bg-zinc-950/80 dark:text-zinc-100">
              {locale === 'ar' ? 'RTL · عربي' : 'LTR · EN'}
            </span>
          </button>
        </motion.div>

        {/* Tile 5: Order Inspector & Timeline (2 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ delay: 0.26, duration: 0.45 }}
          onMouseMove={onSpotMove}
          className="spotlight-card flex flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 md:col-span-2"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-500">
              <Check size={13} />
              {cards.timeline.tag}
            </span>
            <h3 className="font-display mt-4 text-lg font-bold">{cards.timeline.title}</h3>
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">{cards.timeline.desc}</p>
          </div>

          <Link
            href="/orders/ORD-1042"
            className="mt-6 inline-flex items-center justify-between rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs font-semibold text-zinc-800 transition-colors hover:border-orange-500/50 hover:text-orange-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
          >
            <span>{cards.timeline.cta} (ORD-1042)</span>
            <ArrowUpRight size={14} className="rtl:rotate-[-90deg]" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
