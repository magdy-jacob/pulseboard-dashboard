'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Pause, Play, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useStoreSimulation } from '../hooks/useStoreSimulation';
import { ALL_EVENT_TYPES } from '../services/eventGenerator';
import type { SimulationActivityProfile, SimulationEventType, SimulationSpeed } from '../types/simulation.types';
import { SimulationStatus } from './SimulationStatus';

export function SimulationControl() {
  const { t } = useI18n();
  const { simulation, prefs, start, pause, resume, reset, updatePrefs } = useStoreSimulation();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const isRunning = simulation.status === 'running';
  const isPaused = simulation.status === 'paused';
  const isIdle = simulation.status === 'idle';
  const hasData = simulation.metrics.eventsGenerated > 0 || !isIdle;

  function toggleEventType(type: SimulationEventType) {
    const exists = prefs.enabledEventTypes.includes(type);
    if (exists && prefs.enabledEventTypes.length === 1) return; // keep at least 1 active
    const next = exists
      ? prefs.enabledEventTypes.filter((x) => x !== type)
      : [...prefs.enabledEventTypes, type];
    updatePrefs({ enabledEventTypes: next });
  }

  return (
    <section className="peak-surface rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
      <SimulationStatus />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
        {/* Primary Playback Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {isIdle && (
            <button
              type="button"
              onClick={start}
              title={t.liveSimulation.start}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-orange-500 px-4 text-xs font-semibold text-white shadow-sm shadow-orange-500/30 transition-colors hover:bg-orange-400"
            >
              <Play size={13} />
              <span>{t.liveSimulation.start}</span>
            </button>
          )}

          {isPaused && (
            <button
              type="button"
              onClick={resume}
              title={t.liveSimulation.resume}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-500"
            >
              <Play size={13} />
              <span>{t.liveSimulation.resume}</span>
            </button>
          )}

          <button
            type="button"
            disabled={!isRunning}
            onClick={pause}
            title={t.liveSimulation.pause}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-xs font-semibold text-zinc-700 transition-colors hover:border-orange-500/50 hover:text-orange-500 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
          >
            <Pause size={13} />
            <span>{t.liveSimulation.pause}</span>
          </button>

          <button
            type="button"
            disabled={!hasData}
            onClick={reset}
            title={t.liveSimulation.reset}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-xs font-semibold text-zinc-700 transition-colors hover:border-red-500/50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
          >
            <RotateCcw size={13} />
            <span>{t.liveSimulation.reset}</span>
          </button>
        </div>

        {/* Speed, Profile & Settings */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-50 p-0.5 text-[11px] dark:border-zinc-800 dark:bg-zinc-950">
            <span className="px-2 font-semibold text-zinc-400">{t.liveSimulation.speedLabel}:</span>
            {(['slow', 'normal', 'fast'] as SimulationSpeed[]).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => updatePrefs({ speed: spd })}
                className={`rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                  prefs.speed === spd
                    ? 'bg-orange-500 text-white'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {t.liveSimulation.speeds[spd]}
              </button>
            ))}
          </div>

          <select
            aria-label={t.liveSimulation.profileLabel}
            value={prefs.activityProfile}
            onChange={(e) => updatePrefs({ activityProfile: e.target.value as SimulationActivityProfile })}
            className="h-8 rounded-xl border border-zinc-200 bg-zinc-50 px-2.5 text-xs font-semibold text-zinc-700 outline-none focus:border-orange-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
          >
            <option value="realistic">{t.liveSimulation.profiles.realistic}</option>
            <option value="high">{t.liveSimulation.profiles.high}</option>
          </select>

          <button
            type="button"
            onClick={() => setSettingsOpen((v) => !v)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
              settingsOpen
                ? 'border-orange-500 bg-orange-500/10 text-orange-500'
                : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-orange-500/50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
            }`}
          >
            <SlidersHorizontal size={13} />
            <span>{t.liveSimulation.settingsBtn}</span>
          </button>
        </div>
      </div>

      {/* Collapsible Simulation Settings */}
      <AnimatePresence>
        {settingsOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-4 grid grid-cols-1 gap-4 rounded-2xl border border-orange-500/20 bg-orange-500/[0.04] p-4 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-5">
                <p className="text-xs font-bold text-orange-500">{t.liveSimulation.settingsTitle}</p>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <label>
                    <span className="block text-zinc-500 dark:text-zinc-400">
                      {t.liveSimulation.intervalLabel} (Min)
                    </span>
                    <input
                      type="number"
                      min={2}
                      max={30}
                      value={Math.round(prefs.minIntervalMs / 1000)}
                      onChange={(e) => {
                        const sec = Math.max(2, Math.min(30, Number(e.target.value) || 5));
                        updatePrefs({
                          minIntervalMs: sec * 1000,
                          maxIntervalMs: Math.max(sec * 1000 + 1000, prefs.maxIntervalMs),
                        });
                      }}
                      className="mt-1 h-8 w-full rounded-lg border border-zinc-200 bg-white px-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                    />
                  </label>
                  <label>
                    <span className="block text-zinc-500 dark:text-zinc-400">
                      {t.liveSimulation.intervalLabel} (Max)
                    </span>
                    <input
                      type="number"
                      min={3}
                      max={60}
                      value={Math.round(prefs.maxIntervalMs / 1000)}
                      onChange={(e) => {
                        const sec = Math.max(Math.round(prefs.minIntervalMs / 1000) + 1, Math.min(60, Number(e.target.value) || 15));
                        updatePrefs({ maxIntervalMs: sec * 1000 });
                      }}
                      className="mt-1 h-8 w-full rounded-lg border border-zinc-200 bg-white px-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                    />
                  </label>
                </div>

                <label className="block text-xs">
                  <span className="block text-zinc-500 dark:text-zinc-400">{t.liveSimulation.maxFeedLabel}</span>
                  <input
                    type="number"
                    min={10}
                    max={100}
                    step={5}
                    value={prefs.maxFeedSize}
                    onChange={(e) => updatePrefs({ maxFeedSize: Math.max(10, Math.min(100, Number(e.target.value) || 40)) })}
                    className="mt-1 h-8 w-32 rounded-lg border border-zinc-200 bg-white px-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                  />
                </label>
              </div>

              <div className="lg:col-span-7">
                <p className="mb-2 text-xs font-bold text-zinc-600 dark:text-zinc-300">
                  {t.liveSimulation.enabledEventsLabel}
                </p>
                <div className="flex flex-wrap gap-2">
                  {ALL_EVENT_TYPES.map((type) => {
                    const checked = prefs.enabledEventTypes.includes(type);
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => toggleEventType(type)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          checked
                            ? 'border-orange-500/40 bg-orange-500/12 text-orange-600 dark:text-orange-400'
                            : 'border-zinc-200 bg-white text-zinc-400 dark:border-zinc-800 dark:bg-zinc-950'
                        }`}
                      >
                        {t.liveSimulation.eventTypes[type]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
