'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, Zap } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LanguageToggle } from '@/components/LanguageToggle';

export function LandingNavbar() {
  const { t } = useI18n();

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-3 z-50 mx-auto w-full max-w-6xl px-4 sm:px-6"
    >
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200/90 bg-white/80 px-4 py-2.5 shadow-lg shadow-zinc-950/5 backdrop-blur-xl dark:border-zinc-800/90 dark:bg-zinc-900/80 dark:shadow-black/30">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500 text-white shadow-md shadow-orange-500/30">
            <Zap size={18} strokeWidth={2.5} />
          </span>
          <span className="font-display text-lg font-bold tracking-tight">
            {t.brand.first}
            <span className="text-orange-500">{t.brand.second}</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-zinc-600 dark:text-zinc-300 md:flex">
          <a href="#features" className="transition-colors hover:text-orange-500">
            {t.nav.features}
          </a>
          <a href="#architecture" className="transition-colors hover:text-orange-500">
            {t.nav.architecture}
          </a>
          <a href="#preview" className="transition-colors hover:text-orange-500">
            {t.nav.preview}
          </a>
          <Link href="/orders" className="transition-colors hover:text-orange-500">
            {t.nav.orders}
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageToggle compact />
          <ThemeToggle />
          <Link
            href="/dashboard"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-orange-500 px-3.5 text-xs font-semibold text-white shadow-md shadow-orange-500/25 transition-all hover:bg-orange-400 sm:text-sm"
          >
            <span>{t.nav.enterDashboard}</span>
            <ArrowRight size={14} className="rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </motion.header>
  );
}
