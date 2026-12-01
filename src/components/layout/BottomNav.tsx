"use client";

import { usePathname } from "next/navigation";
import { NavItem } from "@/components/layout/NavItem";
import { NAV_ITEMS, type NavBadges } from "@/constants/navigation";
import { isRouteActive } from "@/lib/utils";

interface BottomNavProps {
  badges?: NavBadges;
}

export function BottomNav({ badges = {} }: BottomNavProps) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200/80 bg-white/90 pb-safe backdrop-blur-md md:hidden"
    >
      <ul className="mx-auto flex max-w-md items-stretch px-2">
        {NAV_ITEMS.map((item) => (
          <li key={item.href} className="flex flex-1">
            <NavItem
              href={item.href}
              label={item.label}
              icon={item.icon}
              isActive={isRouteActive(pathname, item.href)}
              variant="tab"
              indicatorId="bottom-nav-indicator"
              badge={badges[item.href]}
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}