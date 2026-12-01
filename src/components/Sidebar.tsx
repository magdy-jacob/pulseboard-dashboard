"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Compass,
  FileSpreadsheet,
  GitCompare,
  Home,
  LayoutDashboard,
  Lightbulb,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  ReceiptText,
  Search,
  Settings,
  Sliders,
  TrendingUp,
  Users,
  X,
  Zap,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageToggle } from "./LanguageToggle";
import { useWorkspace } from "./WorkspaceContext";
import { triggerCommandPalette } from "./CommandPalette";
import { SimulationStatus } from "@/features/live-simulation/components/SimulationStatus";

interface NavLinkItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badge?: number;
}

function Brand({ collapsed = false }: { collapsed?: boolean }) {
  const { t } = useI18n();
  return (
    <Link href="/" className="flex items-center gap-2.5 overflow-hidden px-1">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-white shadow-lg shadow-orange-500/30">
        <Zap size={18} strokeWidth={2.5} />
      </span>
      {!collapsed && (
        <span className="font-display truncate text-lg font-bold tracking-tight">
          {t.brand.first}
          <span className="text-orange-500">{t.brand.second}</span>
        </span>
      )}
    </Link>
  );
}

function GroupedNav({
  collapsed = false,
  onNavigate,
  unreadInsights = 0,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
  unreadInsights?: number;
}) {
  const pathname = usePathname();
  const { t } = useI18n();

  const groups: { title: string; items: NavLinkItem[] }[] = [
    {
      title: t.nav.workspaceGroup,
      items: [
        { href: "/dashboard", label: t.nav.dashboard, icon: LayoutDashboard },
        { href: "/orders", label: t.nav.orders, icon: ReceiptText },
        { href: "/customers", label: t.nav.customers, icon: Users },
        { href: "/products", label: t.nav.products, icon: Package },
        { href: "/analytics", label: t.nav.analytics, icon: GitCompare },
      ],
    },
    {
      title: t.nav.intelligenceGroup,
      items: [
        {
          href: "/insights",
          label: t.nav.insights,
          icon: Lightbulb,
          badge: unreadInsights,
        },
        { href: "/forecasting", label: t.nav.forecasting, icon: TrendingUp },
      ],
    },
    {
      title: t.nav.toolsGroup,
      items: [
        { href: "/simulator", label: t.nav.simulator, icon: Sliders },
        { href: "/reports", label: t.nav.reports, icon: FileSpreadsheet },
        { href: "/settings", label: t.nav.settings, icon: Settings },
      ],
    },
  ];

  return (
    <nav className="flex flex-col gap-5">
      {groups.map((group) => (
        <div key={group.title} className="flex flex-col gap-1">
          {!collapsed && (
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
              {group.title}
            </p>
          )}
          {group.items.map(({ href, label, icon: Icon, badge }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                title={collapsed ? label : undefined}
                className={`relative flex items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                  collapsed ? "justify-center px-2" : ""
                } ${
                  active
                    ? "text-orange-500"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-xl bg-orange-500/10 ring-1 ring-orange-500/30"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative flex items-center gap-2.5">
                  <Icon size={17} className="shrink-0" />
                  {!collapsed && <span className="truncate">{label}</span>}
                </span>
                {!collapsed && badge !== undefined && badge > 0 && (
                  <span className="relative rounded-full bg-orange-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

export function Sidebar() {
  const [open, setOpen] = useState(false);
  const { t, isRtl } = useI18n();
  const { sidebarCollapsed, toggleSidebarCollapsed } = useWorkspace();

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-zinc-200 bg-white/85 px-4 py-3 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/85 lg:hidden print:hidden">
        <Brand />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={triggerCommandPalette}
            aria-label={t.nav.searchTrigger}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400"
          >
            <Search size={16} />
          </button>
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

      {/* Mobile drawer */}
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
              initial={{ x: isRtl ? "100%" : "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: isRtl ? "100%" : "-100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 34 }}
              className="fixed inset-y-0 start-0 z-50 flex w-72 flex-col gap-6 overflow-y-auto border-e border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950 lg:hidden"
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
              <GroupedNav onNavigate={() => setOpen(false)} />
              <div className="mt-auto space-y-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                <Link
                  href="/"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between rounded-xl border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-600 dark:border-zinc-800 dark:text-zinc-300"
                >
                  <span className="flex items-center gap-2">
                    <Home size={14} /> {t.nav.home}
                  </span>
                  <ArrowUpRight size={13} className="rtl:rotate-[-90deg]" />
                </Link>
                <p className="text-xs text-zinc-400 dark:text-zinc-600">
                  {t.nav.mobileNote}
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <aside
        className={`fixed inset-y-0 start-0 z-30 hidden flex-col gap-5 overflow-y-auto border-e border-zinc-200 bg-white/95 py-5 backdrop-blur-md transition-[width,padding] duration-200 dark:border-zinc-800 dark:bg-zinc-950/95 lg:flex print:hidden ${
          sidebarCollapsed ? "w-20 px-3" : "w-64 px-4"
        }`}
      >
        <div
          className={`flex items-center ${sidebarCollapsed ? "justify-center" : "justify-between gap-2"}`}
        >
          <Brand collapsed={sidebarCollapsed} />
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={toggleSidebarCollapsed}
              aria-label={t.nav.collapseSidebar}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-zinc-200"
            >
              <PanelLeftClose size={16} className="rtl:rotate-180" />
            </button>
          )}
        </div>

        {sidebarCollapsed && (
          <button
            type="button"
            onClick={toggleSidebarCollapsed}
            aria-label={t.nav.expandSidebar}
            className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-zinc-200"
          >
            <PanelLeftOpen size={16} className="rtl:rotate-180" />
          </button>
        )}

        <GroupedNav collapsed={sidebarCollapsed} />

        {!sidebarCollapsed && (
          <div className="peak-surface mt-auto rounded-2xl border border-orange-500/20 bg-orange-500/[0.04] p-3.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-orange-500">
                {t.nav.portfolioBadge}
              </p>
              <Link
                href="/"
                className="inline-flex items-center gap-0.5 text-[11px] font-medium text-zinc-500 transition-colors hover:text-orange-500 dark:text-zinc-400"
              >
                {t.nav.home}
                <ArrowUpRight size={12} className="rtl:rotate-[-90deg]" />
              </Link>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
              {t.nav.portfolioHint}
            </p>
          </div>
        )}
      </aside>
    </>
  );
}

export function DashboardTopBar() {
  const { t } = useI18n();
  const { openOnboarding, simulation } = useWorkspace();

  return (
    <header className="sticky top-0 z-20 hidden items-center justify-between gap-4 border-b border-zinc-200/80 bg-zinc-50/85 px-6 py-3 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/85 lg:flex print:hidden">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={triggerCommandPalette}
          className="flex h-9 w-72 items-center justify-between rounded-xl border border-zinc-200 bg-white px-3 text-xs text-zinc-400 transition-colors hover:border-orange-500/50 hover:text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:text-zinc-300"
        >
          <span className="flex items-center gap-2">
            <Search size={14} className="text-orange-500" />
            <span>{t.nav.searchTrigger}</span>
          </span>
          <kbd className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
            Ctrl+K
          </kbd>
        </button>

        {simulation.status !== "idle" && <SimulationStatus compact />}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={openOnboarding}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-700 transition-colors hover:border-orange-500/50 hover:text-orange-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
        >
          <Compass size={14} className="text-orange-500" />
          <span>{t.nav.demoGuide}</span>
        </button>
        <LanguageToggle compact />
        <ThemeToggle />
      </div>
    </header>
  );
}
