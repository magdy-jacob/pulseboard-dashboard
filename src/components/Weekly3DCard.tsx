'use client';

import dynamic from 'next/dynamic';
import { motion } from 'motion/react';

const Scene = dynamic(() => import('./WeeklyScene'), {
  ssr: false,
  loading: () => (
    <div className="flex h-56 items-center justify-center text-sm text-zinc-400">Loading 3D view…</div>
  ),
});

export function Weekly3DCard({ values }: { values: number[] }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.55, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="font-display text-base font-bold">Last 7 days in 3D</h2>
        <span className="text-xs text-zinc-400">three.js</span>
      </div>
      <div className="h-56 w-full overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-950" dir="ltr">
        <Scene values={values} />
      </div>
      <p className="mt-3 text-xs text-zinc-400">Drag to orbit. Revenue per day, oldest on the left.</p>
    </motion.section>
  );
}
