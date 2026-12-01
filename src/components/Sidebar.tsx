'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { Home, LayoutDashboard, ReceiptText, Settings, Menu, X, Zap, ArrowUpRight } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { ThemeToggle } from './ThemeToggle';
import { LanguageToggle } from './LanguageToggle';

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { t } = useI18n();

  const links = [
    { href: '/', label: t.nav.home, icon: Home, exact: true },
    { href: '/dashboard', label: t.nav.overview, icon: LayoutDashboard, exact: false },
    { href: '/orders', label: t.nav.orders, icon: ReceiptText, exact: false },
    { href: '/settings', label: t.nav.settings, icon: Settings, exact: false },
  ];

  return (
    <nav className="flex flex-col gap-1">
      {links.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              active
                ? 'text-orange-500'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            {active && (
              <motion.span
                layoutId="nav-active"
                className="absolute inset-0 rounded-xl bg-orange-500/10 ring-1 ring-orange-500/30"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <Icon size={17} className="relative shrink-0" />
            <span className="relative">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function Brand() {
  const { t } = useI18n();
  return (
    <Link href="/" className="flex items-center gap-2.5 px-1">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-white shadow-lg shadow-orange-500/30">
        <Zap size={18} strokeWidth={2.5} />
      </span>
      <span className="font-display text-lg font-bold tracking-tight">
        {t.brand.first}
        <span className="text-orange-500">{t.brand.second}</span>
      </span>
    </Link>
  );
}

export function Sidebar() {
  const [open, setOpen] = useState(false);
  const { t, isRtl } = useI18n();

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-zinc-200 bg-white/85 px-4 py-3 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/85 lg:hidden">
        <Brand />
        <div className="flex items-center gap-2">
          <LanguageToggle compact />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={t.nav.openMenu}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400"
          >
            <Menu size={18} />
          </button>
        </div>
      </div>

      {/* Mobile drawer (slides from inline-start: left in LTR, right in RTL) */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: isRtl ? '100%' : '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: isRtl ? '100%' : '-100%' }}
              transition={{ type: 'spring', stiffness: 340, damping: 34 }}
              className="fixed inset-y-0 start-0 z-50 flex w-72 flex-col gap-8 border-e border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950 lg:hidden"
            >
              <div className="flex items-center justify-between">
                <Brand />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={t.nav.closeMenu}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                >
                  <X size={18} />
                </button>
              </div>
              <NavItems onNavigate={() => setOpen(false)} />
              <div className="mt-auto space-y-3">
                <div className="flex items-center gap-2">
                  <LanguageToggle />
                  <ThemeToggle />
                </div>
                <p className="text-xs text-zinc-400 dark:text-zinc-600">{t.nav.mobileNote}</p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 start-0 z-30 hidden w-64 flex-col gap-7 border-e border-zinc-200 bg-white/95 px-5 py-6 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/95 lg:flex">
        <div className="flex items-center justify-between gap-2">
          <Brand />
          <ThemeToggle />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50/70 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900/70">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {isRtl ? 'اللغة والاتجاه' : 'Language / Dir'}
          </span>
          <LanguageToggle compact />
        </div>

        <NavItems />

        <div className="peak-surface mt-auto rounded-2xl border border-orange-500/20 bg-orange-500/[0.04] p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-orange-500">{t.nav.portfolioBadge}</p>
            <Link
              href="/"
              className="inline-flex items-center gap-0.5 text-[11px] font-medium text-zinc-500 transition-colors hover:text-orange-500 dark:text-zinc-400"
            >
              {t.nav.home}
              <ArrowUpRight size={12} className="rtl:rotate-[-90deg]" />
            </Link>
          </div>
          <p className="mt-1.5 text-xs leading-5 text-zinc-500 dark:text-zinc-400">
            {t.nav.portfolioHint}
          </p>
        </div>
      </aside>
    </>
  );
}
