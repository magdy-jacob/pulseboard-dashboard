'use client';

import dynamic from 'next/dynamic';
import { motion } from 'motion/react';
import { useI18n } from '@/lib/i18n';

function LoadingScenePlaceholder() {
  const { t } = useI18n();
  return <div className="flex h-56 items-center justify-center text-sm text-zinc-400">{t.dashboard.loading3D}</div>;
}

const Scene = dynamic(() => import('./WeeklyScene'), {
  ssr: false,
  loading: () => <LoadingScenePlaceholder />,
});

export function Weekly3DCard({ values }: { values: number[] }) {
  const { t } = useI18n();

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="peak-surface relative rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-orange-500/40 to-transparent"
      />
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="font-display text-base font-bold">{t.dashboard.last7Days3D}</h2>
        <span className="rounded-full bg-orange-500/10 px-2 py-0.5 text-[11px] font-semibold text-orange-500">
          {t.dashboard.threeJsTag}
        </span>
      </div>
      <div className="h-56 w-full overflow-hidden rounded-xl border border-zinc-200/70 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950" dir="ltr">
        <Scene values={values} />
      </div>
      <p className="mt-3 text-xs text-zinc-400">{t.dashboard.dragToOrbit}</p>
    </motion.section>
  );
}
