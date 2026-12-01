import type { ReactNode } from "react";
import { BottomNav } from "@/components/layout/BottomNav";
import { TopNav } from "@/components/layout/TopNav";
import { PLACEHOLDER_NAV_BADGES } from "@/constants/navigation";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-neutral-50 text-neutral-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-neutral-900 focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
      >
        Skip to content
      </a>

      <TopNav badges={PLACEHOLDER_NAV_BADGES} />

      <main
        id="main-content"
        className="flex flex-1 flex-col pb-[calc(5rem+var(--safe-bottom))] md:pb-0"
      >
        {children}
      </main>

      <BottomNav badges={PLACEHOLDER_NAV_BADGES} />
    </div>
  );
}