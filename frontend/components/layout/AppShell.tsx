"use client";

import { Sidebar } from "./Sidebar";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      {/* Add top padding on mobile for the header, left padding on desktop for sidebar */}
      <main className="pt-14 lg:pt-0 lg:pl-64">
        <div className="min-h-screen">{children}</div>
      </main>
    </div>
  );
}
