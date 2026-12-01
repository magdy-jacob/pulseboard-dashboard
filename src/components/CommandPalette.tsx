'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  BarChart3,
  FileSpreadsheet,
  GitCompare,
  Home,
  LayoutDashboard,
  Lightbulb,
  Package,
  ReceiptText,
  RotateCcw,
  Search,
  Settings,
  Sliders,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { CUSTOMERS, PRODUCTS_CATALOG } from '@/lib/data';
import { useI18n } from '@/lib/i18n';
import { useWorkspace } from './WorkspaceContext';
import { useThemeMode } from './ThemeToggle';
import { useToast } from './ToastProvider';

interface PaletteItem {
  id: string;
  group: 'pages' | 'actions' | 'orders' | 'customers' | 'products';
  label: string;
  subtitle?: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  onSelect: () => void;
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded bg-orange-500/20 px-0.5 text-orange-600 dark:text-orange-400">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

const PALETTE_OPEN_EVENT = 'pulseboard-open-command-palette';

export function triggerCommandPalette() {
  window.dispatchEvent(new Event(PALETTE_OPEN_EVENT));
}

export function CommandPalette() {
  const router = useRouter();
  const { t, toggleLocale } = useI18n();
  const { orders, openOnboarding, resetWorkspace } = useWorkspace();
  const { toggle: toggleTheme } = useThemeMode();
  const { toast } = useToast();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => {
          if (!prev) {
            setQuery('');
            setActiveIndex(0);
          }
          return !prev;
        });
      }
    }
    function onOpenEvent() {
      setQuery('');
      setActiveIndex(0);
      setOpen(true);
    }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener(PALETTE_OPEN_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener(PALETTE_OPEN_EVENT, onOpenEvent);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const go = (path: string) => () => {
      setOpen(false);
      router.push(path);
    };

    const pages: PaletteItem[] = [
      { id: 'pg-home', group: 'pages', label: t.nav.home, subtitle: '/', icon: Home, onSelect: go('/') },
      { id: 'pg-dash', group: 'pages', label: t.nav.dashboard, subtitle: '/dashboard', icon: LayoutDashboard, onSelect: go('/dashboard') },
      { id: 'pg-orders', group: 'pages', label: t.nav.orders, subtitle: '/orders', icon: ReceiptText, onSelect: go('/orders') },
      { id: 'pg-cust', group: 'pages', label: t.nav.customers, subtitle: '/customers', icon: Users, onSelect: go('/customers') },
      { id: 'pg-prod', group: 'pages', label: t.nav.products, subtitle: '/products', icon: Package, onSelect: go('/products') },
      { id: 'pg-analytics', group: 'pages', label: t.nav.analytics, subtitle: '/analytics', icon: GitCompare, onSelect: go('/analytics') },
      { id: 'pg-insights', group: 'pages', label: t.nav.insights, subtitle: '/insights', icon: Lightbulb, onSelect: go('/insights') },
      { id: 'pg-forecast', group: 'pages', label: t.nav.forecasting, subtitle: '/forecasting', icon: TrendingUp, onSelect: go('/forecasting') },
      { id: 'pg-sim', group: 'pages', label: t.nav.simulator, subtitle: '/simulator', icon: Sliders, onSelect: go('/simulator') },
      { id: 'pg-rep', group: 'pages', label: t.nav.reports, subtitle: '/reports', icon: FileSpreadsheet, onSelect: go('/reports') },
      { id: 'pg-set', group: 'pages', label: t.nav.settings, subtitle: '/settings', icon: Settings, onSelect: go('/settings') },
    ];

    const actions: PaletteItem[] = [
      {
        id: 'act-theme',
        group: 'actions',
        label: t.commandPalette.actions.toggleTheme,
        icon: Activity,
        onSelect: () => {
          toggleTheme();
          setOpen(false);
        },
      },
      {
        id: 'act-lang',
        group: 'actions',
        label: t.commandPalette.actions.toggleLang,
        icon: BarChart3,
        onSelect: () => {
          toggleLocale();
          setOpen(false);
        },
      },
      {
        id: 'act-guide',
        group: 'actions',
        label: t.commandPalette.actions.openGuide,
        icon: Sparkles,
        onSelect: () => {
          setOpen(false);
          openOnboarding();
        },
      },
      {
        id: 'act-reset',
        group: 'actions',
        label: t.commandPalette.actions.resetDemo,
        icon: RotateCcw,
        onSelect: () => {
          resetWorkspace();
          setOpen(false);
          toast(t.toasts.workspaceReset);
        },
      },
    ];

    const q = query.trim().toLowerCase();
    const base = [...pages, ...actions];

    if (!q) return base;

    const matchedBase = base.filter(
      (i) => i.label.toLowerCase().includes(q) || (i.subtitle?.toLowerCase().includes(q) ?? false),
    );

    const matchedOrders: PaletteItem[] = orders
      .filter(
        (o) =>
          o.id.toLowerCase().includes(q) ||
          o.customer.toLowerCase().includes(q) ||
          o.product.toLowerCase().includes(q),
      )
      .slice(0, 5)
      .map((o) => ({
        id: `ord-${o.id}`,
        group: 'orders',
        label: `${o.id} · ${o.customer}`,
        subtitle: `${o.product} · $${Math.round(o.amount)}`,
        icon: ReceiptText,
        onSelect: go(`/orders/${o.id}`),
      }));

    const matchedCustomers: PaletteItem[] = CUSTOMERS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q),
    )
      .slice(0, 5)
      .map((c) => ({
        id: `cust-${c.id}`,
        group: 'customers',
        label: c.name,
        subtitle: `${c.id} · ${c.email}`,
        icon: Users,
        onSelect: go(`/customers?select=${encodeURIComponent(c.id)}`),
      }));

    const matchedProducts: PaletteItem[] = PRODUCTS_CATALOG.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q),
    )
      .slice(0, 5)
      .map((p) => ({
        id: `prod-${p.sku}`,
        group: 'products',
        label: p.name,
        subtitle: `${p.sku} · $${p.price}`,
        icon: Package,
        onSelect: go(`/products?q=${encodeURIComponent(p.sku)}`),
      }));

    return [...matchedBase, ...matchedOrders, ...matchedCustomers, ...matchedProducts];
  }, [query, orders, router, t, toggleTheme, toggleLocale, openOnboarding, resetWorkspace, toast]);

  const safeActive = Math.min(activeIndex, Math.max(0, items.length - 1));

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (items.length ? (i + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
    } else if (e.key === 'Enter' && items[safeActive]) {
      e.preventDefault();
      items[safeActive].onSelect();
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-16 sm:pt-24 print:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Global Command Palette"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-black/55 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            onKeyDown={handleKeyDown}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
              <Search size={17} className="shrink-0 text-orange-500" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder={t.commandPalette.placeholder}
                className="w-full bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <X size={16} />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-2">
              {items.length === 0 ? (
                <p className="py-10 text-center text-sm text-zinc-400">{t.commandPalette.empty}</p>
              ) : (
                <ul className="flex flex-col gap-0.5">
                  {items.map((item, idx) => {
                    const Icon = item.icon;
                    const active = idx === safeActive;
                    const showHeader = idx === 0 || items[idx - 1].group !== item.group;
                    return (
                      <li key={item.id}>
                        {showHeader && (
                          <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                            {t.commandPalette.groups[item.group]}
                          </p>
                        )}
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={item.onSelect}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-start text-sm transition-colors ${
                            active
                              ? 'bg-orange-500/12 text-orange-600 dark:text-orange-400'
                              : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800/70'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <Icon size={15} className={active ? 'text-orange-500' : 'text-zinc-400'} />
                            <span className="truncate font-medium">
                              <HighlightedText text={item.label} query={query} />
                            </span>
                          </div>
                          {item.subtitle && (
                            <span className="shrink-0 font-mono text-[11px] text-zinc-400">
                              <HighlightedText text={item.subtitle} query={query} />
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-zinc-200 bg-zinc-50 px-4 py-2 text-[11px] text-zinc-400 dark:border-zinc-800 dark:bg-zinc-950">
              <span>{t.commandPalette.shortcutHint}</span>
              <span className="font-mono">Ctrl + K</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
