"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";

/** Shows children after a short delay, with the given skeleton meanwhile. */
export function SkeletonGate({
  skeleton,
  children,
}: {
  skeleton: React.ReactNode;
  children: React.ReactNode;
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 450);
    return () => clearTimeout(t);
  }, []);
  return ready ? <>{children}</> : <>{skeleton}</>;
}

export function DashboardSkeleton() {
  const { t } = useI18n();
  const bar = "animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800";
  return (
    <div
      className="flex flex-col gap-6"
      aria-label={t.dashboard.loadingDashboard}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className={`${bar} h-4 w-24`} />
            <div className={`${bar} mt-3 h-8 w-32`} />
            <div className={`${bar} mt-4 h-14 w-full`} />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className={`${bar} h-72 rounded-2xl xl:col-span-2`} />
        <div className={`${bar} h-72 rounded-2xl`} />
      </div>
      <div className={`${bar} h-72 rounded-3xl`} />
      <div className={`${bar} h-80 rounded-2xl`} />
    </div>
  );
}
