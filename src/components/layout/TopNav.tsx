"use client";

import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { NavItem } from "@/components/layout/NavItem";
import { NAV_ITEMS, type NavBadges } from "@/constants/navigation";
import { isRouteActive } from "@/lib/utils";

interface TopNavProps {
  badges?: NavBadges;
}

export function TopNav({ badges = {} }: TopNavProps) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-white/80 pt-safe backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 md:grid md:h-16 md:grid-cols-[1fr_auto_1fr] md:px-6">
        <div className="flex justify-start">
          <BrandLogo />
        </div>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-1 rounded-full border border-neutral-200/80 bg-white p-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <NavItem
                  href={item.href}
                  label={item.label}
                  icon={item.icon}
                  isActive={isRouteActive(pathname, item.href)}
                  variant="pill"
                  indicatorId="top-nav-indicator"
                  badge={badges[item.href]}
                />
              </li>
            ))}
          </ul>
        </nav>

        {/* Reserved slot (future profile/avatar) keeps the nav truly centered. */}
        <div aria-hidden className="hidden md:block" />
      </div>
    </header>
  );
}