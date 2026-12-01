'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { Bell, Mail, Moon, Shield, Gauge } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { LanguageToggle } from '@/components/LanguageToggle';
import { ThemeToggle } from '@/components/ThemeToggle';

const TOGGLE_ICONS = [Bell, Mail, Moon, Gauge, Shield];

function Toggle({
  label,
  hint,
  icon: Icon,
  defaultOn = false,
}: {
  label: string;
  hint: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  defaultOn?: boolean;
}) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-500/10 text-orange-500">
          <Icon size={16} />
        </span>
        <div>
          <p className="text-sm font-semibold">{label}</p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{hint}</p>
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => setOn(!on)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? 'bg-orange-500' : 'bg-zinc-300 dark:bg-zinc-700'}`}
      >
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 500, damping: 32 }}
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow ${on ? 'end-0.5' : 'start-0.5'}`}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const { t } = useI18n();

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          <span className="text-orange-500">{t.settings.title}</span>
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">{t.settings.subtitle}</p>
      </motion.div>

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08, duration: 0.45 }}
        className="peak-surface divide-y divide-zinc-100 rounded-2xl border border-zinc-200 bg-white px-5 shadow-sm dark:divide-zinc-800/60 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="py-4">
          <h2 className="font-display text-sm font-bold">{t.settings.liveSectionTitle}</h2>
        </div>
        <div className="flex items-center justify-between gap-4 py-4">
          <div>
            <p className="text-sm font-semibold">{t.fernly.controls.languageLabel}</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.fernly.controls.languageDesc}</p>
          </div>
          <LanguageToggle />
        </div>
        <div className="flex items-center justify-between gap-4 py-4">
          <div>
            <p className="text-sm font-semibold">{t.fernly.controls.themeLabel}</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.fernly.controls.themeDesc}</p>
          </div>
          <ThemeToggle />
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.14, duration: 0.45 }}
        className="peak-surface divide-y divide-zinc-100 rounded-2xl border border-zinc-200 bg-white px-5 shadow-sm dark:divide-zinc-800/60 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="py-4">
          <h2 className="font-display text-sm font-bold">{t.settings.preferencesTitle}</h2>
        </div>
        {t.settings.toggles.map((item, idx) => (
          <Toggle
            key={item.label}
            label={item.label}
            hint={item.hint}
            icon={TOGGLE_ICONS[idx] ?? Bell}
            defaultOn={item.defaultOn}
          />
        ))}
      </motion.section>

      <p className="text-xs text-zinc-400 dark:text-zinc-600">{t.settings.credit}</p>
    </div>
  );
}
