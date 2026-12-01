'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Play, ShieldCheck, Sparkles, Terminal } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export function ProvablyHero() {
  const { t } = useI18n();
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section className="relative overflow-hidden pb-16 pt-12 sm:pb-24 sm:pt-16">
      {/* Signature orange atmospheric radial glow & grid */}
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-orange-500/12 blur-[120px] dark:bg-orange-500/15"
      />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10">
        {/* Left/Start Editorial Column (Provably SaaS Hero layout) */}
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 rounded-full border border-orange-500/25 bg-orange-500/10 px-3.5 py-1.5 text-xs font-semibold text-orange-600 dark:text-orange-400"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-orange-500" />
            </span>
            <span>{t.landing.badge}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="font-display mt-6 text-4xl font-bold leading-[1.12] tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl lg:text-6xl"
          >
            {t.landing.heroTitleStart}{' '}
            <span className="bg-gradient-to-r from-orange-500 via-orange-400 to-amber-500 bg-clip-text text-transparent">
              {t.landing.heroTitleAccent}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-lg"
          >
            {t.landing.heroDesc}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.24, duration: 0.5 }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <Link
              href="/dashboard"
              className="group relative inline-flex h-12 items-center gap-2.5 overflow-hidden rounded-xl bg-orange-500 px-6 text-sm font-semibold text-white shadow-xl shadow-orange-500/30 transition-all hover:-translate-y-0.5 hover:bg-orange-400"
            >
              <Sparkles size={16} />
              <span>{t.landing.primaryCta}</span>
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
            </Link>

            <a
              href="#preview"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-5 text-sm font-semibold text-zinc-800 transition-all hover:border-orange-500/50 hover:text-orange-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <Play size={14} className="text-orange-500" />
              <span>{t.landing.secondaryCta}</span>
            </a>
          </motion.div>

          {/* Compact stats bar */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.32, duration: 0.5 }}
            className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4"
          >
            {t.landing.heroStats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-zinc-200/80 bg-white/70 px-3.5 py-3 backdrop-blur-sm dark:border-zinc-800/90 dark:bg-zinc-900/60"
              >
                <p className="font-display text-xl font-bold text-orange-500">{stat.value}</p>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right/End Column: @clevision/provably style ProvablyCredential Verification Stack */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          <div className="peak-surface relative rounded-3xl border border-zinc-200 bg-white/90 p-5 shadow-2xl shadow-zinc-950/10 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-900/90 dark:shadow-black/50">
            {/* Credential Header Bar */}
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4 dark:border-zinc-800">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/12 text-orange-500 ring-1 ring-orange-500/25">
                  <ShieldCheck size={18} />
                </span>
                <div>
                  <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {t.landing.provably.headerTag}
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {t.landing.provably.seedLabel}: <span className="font-mono text-orange-500">{t.landing.provably.seedValue}</span>
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 size={12} />
                {t.landing.provably.verifiedBadge}
              </span>
            </div>

            {/* Interactive ProvablyCredential Cards */}
            <div className="mt-4 flex flex-col gap-3">
              {t.landing.provably.cards.map((card, i) => {
                const selected = activeIndex === i;
                return (
                  <motion.button
                    key={card.title}
                    type="button"
                    onClick={() => setActiveIndex(i)}
                    whileHover={{ y: -2 }}
                    className={`group relative w-full rounded-2xl border p-4 text-start transition-all ${
                      selected
                        ? 'border-orange-500/50 bg-orange-500/[0.06] shadow-md shadow-orange-500/10'
                        : 'border-zinc-200/80 bg-zinc-50/70 hover:border-orange-500/30 dark:border-zinc-800 dark:bg-zinc-950/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-2 w-2 rounded-full ${
                              selected ? 'bg-orange-500 shadow-[0_0_8px_#f97316]' : 'bg-zinc-400 dark:bg-zinc-600'
                            }`}
                          />
                          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                            {card.title}
                          </span>
                        </div>
                        <p className="font-display mt-1.5 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                          {card.metric}
                        </p>
                      </div>

                      <span className="rounded-full bg-orange-500/10 px-2.5 py-1 text-[11px] font-semibold text-orange-600 dark:text-orange-400">
                        {card.delta}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200/60 pt-2.5 text-[11px] dark:border-zinc-800/80">
                      <span className="text-zinc-500 dark:text-zinc-400">{card.detail}</span>
                      <span className="inline-flex items-center gap-1 font-mono text-zinc-400 dark:text-zinc-500">
                        <Terminal size={11} className="text-orange-500" />
                        {card.hash}
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
