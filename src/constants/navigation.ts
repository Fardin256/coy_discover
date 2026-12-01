import { Compass, Heart, House, type LucideIcon } from "lucide-react";

export type NavHref = "/" | "/discover" | "/matches";

export interface NavItemConfig {
  readonly href: NavHref;
  readonly label: string;
  readonly icon: LucideIcon;
}

export const NAV_ITEMS: readonly NavItemConfig[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/matches", label: "Matches", icon: Heart },
];

/** Badge counts keyed by route. Omitted or 0 means no badge. */
export type NavBadges = Partial<Record<NavHref, number>>;

/**
 * Static placeholder so the badge UI is visible during review.
 * Replace with real match counts once data fetching exists.
 */
export const PLACEHOLDER_NAV_BADGES: NavBadges = {};