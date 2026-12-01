'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Compass, X } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useWorkspace } from './WorkspaceContext';

export function DemoOnboardingModal() {
  const { t } = useI18n();
  const { onboardingOpen, closeOnboarding } = useWorkspace();
  const [step, setStep] = useState(0);

  const steps = t.onboarding.steps;
  const safeStep = Math.min(step, steps.length - 1);
  const current = steps[safeStep];
  const isLast = safeStep === steps.length - 1;

  function handleClose() {
    setStep(0);
    closeOnboarding(true);
  }

  return (
    <AnimatePresence>
      {onboardingOpen && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center px-4 print:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={t.onboarding.badge}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.22 }}
            className="peak-surface relative z-10 w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-500">
                <Compass size={13} />
                {t.onboarding.badge}
              </span>
              <button
                type="button"
                onClick={handleClose}
                aria-label={t.onboarding.skip}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-5">
              <div className="flex gap-1.5">
                {steps.map((s, idx) => (
                  <span
                    key={s.title}
                    className={`h-1.5 flex-1 rounded-full transition-colors ${
                      idx <= safeStep ? 'bg-orange-500' : 'bg-zinc-200 dark:bg-zinc-800'
                    }`}
                  />
                ))}
              </div>

              <h3 className="font-display mt-5 text-xl font-bold">{current.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                {current.desc}
              </p>
            </div>

            <div className="mt-7 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="text-xs font-semibold text-zinc-400 transition-colors hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                {t.onboarding.skip}
              </button>

              <div className="flex items-center gap-2">
                {safeStep > 0 && (
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                    className="inline-flex h-9 items-center gap-1 rounded-xl border border-zinc-200 px-3 text-xs font-semibold text-zinc-700 hover:border-orange-500/40 dark:border-zinc-800 dark:text-zinc-300"
                  >
                    <ArrowLeft size={13} className="rtl:rotate-180" />
                    {t.onboarding.prev}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (isLast) handleClose();
                    else setStep((s) => s + 1);
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-orange-500 px-4 text-xs font-semibold text-white shadow-sm shadow-orange-500/30 hover:bg-orange-400"
                >
                  <span>{isLast ? t.onboarding.finish : t.onboarding.next}</span>
                  <ArrowRight size={13} className="rtl:rotate-180" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
