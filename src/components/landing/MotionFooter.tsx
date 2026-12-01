'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowRight, Sparkles, Zap } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

function MagneticDashboardPill({ label }: { label: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 16, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 260, damping: 16, mass: 0.4 });

  function handleMove(e: React.MouseEvent<HTMLAnchorElement>) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * 0.25);
    y.set(dy * 0.25);
  }

  function handleLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div style={{ x: springX, y: springY }} className="inline-block">
      <Link
        ref={ref}
        href="/dashboard"
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        className="group inline-flex items-center gap-3 rounded-full border border-orange-500/40 bg-orange-500 px-7 py-4 text-sm font-bold text-white shadow-2xl shadow-orange-500/35 backdrop-blur-md transition-colors hover:bg-orange-400 sm:text-base"
      >
        <Sparkles size={18} />
        <span>{label}</span>
        <ArrowRight size={17} className="transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
      </Link>
    </motion.div>
  );
}

/**
 * Inspired by @jahed/motion-footer on 21st.dev:
 * Curtain reveal scroll parallax, diagonal marquee, aurora glow,
 * grid backdrop, physics-based magnetic pill, and giant masked display text.
 */
export function MotionFooter() {
  const { t, toggleLocale } = useI18n();
  const containerRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end end'],
  });

  const rawY = useTransform(scrollYProgress, [0, 1], [-48, 0]);
  const rawOpacity = useTransform(scrollYProgress, [0, 0.55, 1], [0.45, 0.9, 1]);
  const parallaxY = useSpring(rawY, { stiffness: 120, damping: 24 });

  return (
    <footer
      ref={containerRef}
      className="relative overflow-hidden border-t border-zinc-200 bg-zinc-100/80 dark:border-zinc-800 dark:bg-zinc-950"
    >
      {/* Dynamic grid backdrop + theme-adaptive orange aurora glow */}
      <div className="bg-grid-dense pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 left-1/2 h-80 w-[720px] -translate-x-1/2 rounded-full bg-orange-500/18 blur-[120px]"
      />

      {/* Diagonal scrolling marquee strip */}
      <div className="relative -mx-8 rotate-[-1.25deg] overflow-hidden border-y border-orange-500/20 bg-orange-500/10 py-2.5 backdrop-blur-sm">
        <div className="animate-marquee flex w-max shrink-0 items-center gap-6 whitespace-nowrap">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="font-display text-xs font-bold tracking-[0.22em] text-orange-600 dark:text-orange-400"
            >
              {t.landing.footer.marquee}
            </span>
          ))}
        </div>
      </div>

      {/* Curtain reveal main footer content */}
      <motion.div
        style={{ y: parallaxY, opacity: rawOpacity }}
        className="relative mx-auto max-w-6xl px-4 pb-10 pt-16 sm:px-6"
      >
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-orange-500">
              {t.landing.footer.eyebrow}
            </p>
            <h2 className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-5xl">
              {t.landing.footer.headline}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
              {t.landing.footer.subcopy}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <MagneticDashboardPill label={t.landing.footer.magneticBtn} />
          </div>
        </div>

        {/* Footer columns */}
        <div className="mt-14 grid grid-cols-1 gap-8 border-t border-zinc-200/90 pt-10 dark:border-zinc-800 sm:grid-cols-3">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500 text-white shadow-lg shadow-orange-500/30">
                <Zap size={18} strokeWidth={2.5} />
              </span>
              <span className="font-display text-lg font-bold tracking-tight">
                {t.brand.first}
                <span className="text-orange-500">{t.brand.second}</span>
              </span>
            </Link>
            <p className="mt-3 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              {t.brand.tagline}
            </p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              {t.landing.footer.navTitle}
            </p>
            <ul className="mt-3 flex flex-col gap-2 text-sm text-zinc-600 dark:text-zinc-400">
              <li>
                <Link href="/dashboard" className="transition-colors hover:text-orange-500">
                  {t.nav.dashboard}
                </Link>
              </li>
              <li>
                <Link href="/orders" className="transition-colors hover:text-orange-500">
                  {t.nav.orders}
                </Link>
              </li>
              <li>
                <Link href="/settings" className="transition-colors hover:text-orange-500">
                  {t.nav.settings}
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={toggleLocale}
                  className="transition-colors hover:text-orange-500"
                >
                  {t.nav.switchLanguage}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              {t.landing.footer.stackTitle}
            </p>
            <ul className="mt-3 flex flex-col gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              {t.landing.footer.stackItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Giant masked typography */}
        <div
          aria-hidden="true"
          className="mt-12 select-none overflow-hidden text-center"
          dir="ltr"
        >
          <p className="font-display bg-gradient-to-b from-zinc-900/20 via-orange-500/25 to-transparent bg-clip-text text-[clamp(3.2rem,13vw,9.5rem)] font-black leading-none tracking-tighter text-transparent dark:from-zinc-100/20 dark:via-orange-500/30 dark:to-transparent">
            PULSEBOARD
          </p>
        </div>

        <p className="mt-4 text-center text-xs text-zinc-500 dark:text-zinc-500">
          {t.landing.footer.copyright}
        </p>
      </motion.div>
    </footer>
  );
}
