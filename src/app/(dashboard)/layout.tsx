'use client';

import { DashboardTopBar, Sidebar } from '@/components/Sidebar';
import { useWorkspace } from '@/components/WorkspaceContext';

export default function DashboardGroupLayout({ children }: { children: React.ReactNode }) {
  const { sidebarCollapsed } = useWorkspace();

  return (
    <div
      className={`min-h-screen transition-[padding] duration-200 print:ps-0 ${
        sidebarCollapsed ? 'lg:ps-20' : 'lg:ps-64'
      }`}
    >
      <Sidebar />
      <DashboardTopBar />
      <main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8 print:px-0 print:py-0">
        {children}
      </main>
    </div>
  );
}
