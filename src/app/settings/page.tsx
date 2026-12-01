'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { Bell, Mail, Moon, Shield, Gauge } from 'lucide-react';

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
        <span className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/10 text-orange-500">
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
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow ${on ? 'right-0.5' : 'left-0.5'}`}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          <span className="text-orange-500">Settings</span>
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Demo preferences. They show form controls and state handling; nothing is saved to a server.
        </p>
      </motion.div>

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.45 }}
        className="divide-y divide-zinc-100 rounded-2xl border border-zinc-200 bg-white px-5 dark:divide-zinc-800/60 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <Toggle label="Order notifications" hint="Get pinged when a new order lands" icon={Bell} defaultOn />
        <Toggle label="Weekly digest email" hint="A summary of revenue and top products" icon={Mail} />
        <Toggle label="Dark mode schedule" hint="Dim the dashboard after sunset" icon={Moon} defaultOn />
        <Toggle label="Compact tables" hint="Tighter rows on the orders page" icon={Gauge} />
        <Toggle label="Two-factor reminders" hint="Nudge me to review account security" icon={Shield} defaultOn />
      </motion.section>

      <p className="text-xs text-zinc-400 dark:text-zinc-600">
        PulseBoard is a portfolio demo by Magdy Jacob: Next.js, Tailwind CSS, TypeScript, Motion and three.js.
      </p>
    </div>
  );
}
