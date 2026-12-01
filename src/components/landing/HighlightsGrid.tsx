'use client';

import { useCallback } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export function HighlightsGrid() {
  const { t } = useI18n();

  const onMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
      <div className="mb-8 max-w-xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-orange-500">
          {t.landing.testimonialsEyebrow}
        </p>
        <h2 className="font-display mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
          {t.landing.testimonialsTitle}
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {t.landing.highlights.map((item, idx) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ delay: idx * 0.08, duration: 0.45 }}
            onMouseMove={onMouseMove}
            className="spotlight-card peak-surface rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-500">
                <CheckCircle2 size={13} />
                {item.metric}
              </span>
            </div>
            <h3 className="font-display mt-4 text-lg font-bold">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
              {item.body}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
