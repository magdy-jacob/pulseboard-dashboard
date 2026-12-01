'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Activity, Trash2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useStoreSimulation } from '../hooks/useStoreSimulation';
import { ALL_EVENT_TYPES } from '../services/eventGenerator';
import type { SimulationEventType } from '../types/simulation.types';
import { LiveEventCard } from './LiveEventCard';

export function ActivityFeed() {
  const { t } = useI18n();
  const { simulation, clearFeed } = useStoreSimulation();
  const [typeFilter, setTypeFilter] = useState<SimulationEventType | 'All'>('All');
  const [nowMs, setNowMs] = useState<number>(0);

  useEffect(() => {
    const id = setInterval(() => {
      setNowMs(Date.now());
    }, 5000);
    return () => clearInterval(id);
  }, []);

  const filteredEvents = useMemo(() => {
    const list =
      typeFilter === 'All'
        ? simulation.events
        : simulation.events.filter((e) => e.type === typeFilter);
    return list.slice(0, 20);
  }, [simulation.events, typeFilter]);

  return (
    <section className="peak-surface flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity size={16} className="text-orange-500" />
          <h2 className="font-display text-base font-bold">{t.liveSimulation.feedTitle}</h2>
        </div>

        <div className="flex items-center gap-1.5">
          <select
            aria-label={t.liveSimulation.allEvents}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as SimulationEventType | 'All')}
            className="h-8 rounded-lg border border-zinc-200 bg-zinc-50 px-2 text-[11px] font-semibold outline-none focus:border-orange-500 dark:border-zinc-800 dark:bg-zinc-950"
          >
            <option value="All">{t.liveSimulation.allEvents}</option>
            {ALL_EVENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {t.liveSimulation.eventTypes[type]}
              </option>
            ))}
          </select>

          {simulation.events.length > 0 && (
            <button
              type="button"
              onClick={clearFeed}
              title={t.liveSimulation.clearFeed}
              aria-label={t.liveSimulation.clearFeed}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-400 transition-colors hover:border-red-500/40 hover:text-red-500 dark:border-zinc-800"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>

      {filteredEvents.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 p-6 text-center dark:border-zinc-800">
          <Activity size={24} className="text-orange-500/70" />
          <p className="font-display mt-2 text-sm font-bold">{t.liveSimulation.emptyFeedTitle}</p>
          <p className="mt-1 max-w-xs text-xs text-zinc-400">{t.liveSimulation.emptyFeedDesc}</p>
        </div>
      ) : (
        <div className="flex max-h-[340px] flex-col gap-2.5 overflow-y-auto pe-1">
          <AnimatePresence initial={false}>
            {filteredEvents.map((evt) => (
              <LiveEventCard key={evt.id} event={evt} nowMs={Math.max(evt.timestamp, nowMs)} />
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
