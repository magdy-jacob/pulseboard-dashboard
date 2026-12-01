import type { Metadata } from 'next';
import { Space_Grotesk, Inter } from 'next/font/google';
import './globals.css';
import { FilterProvider } from '@/components/FilterContext';
import { MotionProvider } from '@/components/MotionProvider';
import { Sidebar } from '@/components/Sidebar';

const display = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk' });
const body = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'PulseBoard - Sales Dashboard',
  description: 'A sales analytics dashboard built with Next.js, Tailwind CSS and TypeScript. Demo data, no backend.',
};

const themeScript = `(function(){try{var t=localStorage.getItem('pulseboard-theme');if(t!=='light'){document.documentElement.classList.add('dark')}else{document.documentElement.classList.remove('dark')}}catch(e){document.documentElement.classList.add('dark')}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${body.variable}`}>
      <body className="bg-zinc-50 text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <MotionProvider>
          <FilterProvider>
          <div className="min-h-screen lg:pl-64">
            <Sidebar />
            <main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">{children}</main>
          </div>
          </FilterProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
