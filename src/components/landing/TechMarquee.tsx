'use client';

import { Layers } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export function TechMarquee() {
  const { t } = useI18n();
  const items = t.landing.marqueeItems;

  return (
    <section className="border-y border-zinc-200/80 bg-white/60 py-6 backdrop-blur-sm dark:border-zinc-800/80 dark:bg-zinc-900/40">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="mb-4 text-center text-xs font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
          {t.landing.marqueeLabel}
        </p>
      </div>

      <div className="marquee-pause relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <div className="animate-marquee flex shrink-0 items-center gap-4 pe-4">
          {[...items, ...items].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
            >
              <Layers size={13} className="text-orange-500" />
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
