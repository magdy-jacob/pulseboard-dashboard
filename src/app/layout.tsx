import type { Metadata } from 'next';
import { Space_Grotesk, Inter, Plus_Jakarta_Sans, Cairo } from 'next/font/google';
import './globals.css';
import { FilterProvider } from '@/components/FilterContext';
import { MotionProvider } from '@/components/MotionProvider';
import { ToastProvider } from '@/components/ToastProvider';
import { WorkspaceProvider } from '@/components/WorkspaceContext';
import { CommandPalette } from '@/components/CommandPalette';
import { DemoOnboardingModal } from '@/components/DemoOnboardingModal';
import { I18nProvider } from '@/lib/i18n';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta' });
const display = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk' });
const body = Inter({ subsets: ['latin'], variable: '--font-inter' });
const cairo = Cairo({ subsets: ['arabic', 'latin'], variable: '--font-cairo' });

export const metadata: Metadata = {
  title: 'PulseBoard - E-commerce Intelligence & Decision Workspace',
  description:
    'Understand your store, discover opportunities, and make better decisions. Frontend-only SaaS analytics platform built with Next.js, React, Tailwind CSS, Motion, Recharts, and Three.js.',
};

const initScript = `(function(){try{var t=localStorage.getItem('pulseboard-theme');if(t!=='light'){document.documentElement.classList.add('dark')}else{document.documentElement.classList.remove('dark')}var l=localStorage.getItem('pulseboard-lang');if(l==='ar'){document.documentElement.lang='ar';document.documentElement.dir='rtl'}else{document.documentElement.lang='en';document.documentElement.dir='ltr'}}catch(e){document.documentElement.classList.add('dark')}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
      className={`${jakarta.variable} ${display.variable} ${body.variable} ${cairo.variable}`}
    >
      <body className="bg-zinc-50 text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
        <MotionProvider>
          <I18nProvider>
            <ToastProvider>
              <WorkspaceProvider>
                <FilterProvider>
                  {children}
                  <CommandPalette />
                  <DemoOnboardingModal />
                </FilterProvider>
              </WorkspaceProvider>
            </ToastProvider>
          </I18nProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
