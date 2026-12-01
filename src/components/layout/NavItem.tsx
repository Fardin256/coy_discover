"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Transition } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { NavBadge } from "@/components/layout/NavBadge";
import { cn } from "@/lib/utils";

type NavItemVariant = "pill" | "tab";

interface NavItemProps {
  href: string;
  label: string;
  icon: LucideIcon;
  isActive: boolean;
  variant: NavItemVariant;
  /** Must be unique per navigation instance (top vs bottom). */
  indicatorId: string;
  badge?: number;
}

export function NavItem({
  href,
  label,
  icon: Icon,
  isActive,
  variant,
  indicatorId,
  badge,
}: NavItemProps) {
  const reduceMotion = useReducedMotion();
  const transition: Transition = reduceMotion
    ? { duration: 0 }
    : { type: "spring", stiffness: 500, damping: 38 };

  const badgeCount = badge ?? 0;
  const accessibleBadge =
    badgeCount > 0 ? (
      <span className="sr-only"> ({badgeCount} new)</span>
    ) : null;

  const iconProps = {
    "aria-hidden": true,
    strokeWidth: isActive ? 2.25 : 1.75,
  } as const;

  if (variant === "pill") {
    return (
      <Link
        href={href}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium outline-none transition-colors",
          "focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white",
          isActive
            ? "text-rose-600"
            : "text-neutral-500 hover:bg-neutral-100/70 hover:text-neutral-900",
        )}
      >
        {isActive ? (
          <motion.span
            layoutId={indicatorId}
            transition={transition}
            className="absolute inset-0 rounded-full bg-rose-50 ring-1 ring-inset ring-rose-100"
          />
        ) : null}
        <Icon className="relative size-[18px]" {...iconProps} />
        <span className="relative">
          {label}
          {accessibleBadge}
        </span>
        <NavBadge count={badgeCount} className="relative" />
      </Link>
    );
  }

  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "relative flex flex-1 flex-col items-center gap-1 rounded-2xl px-2 pb-2 pt-2.5 text-[11px] font-medium outline-none transition-colors",
        "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-rose-500",
        isActive ? "text-rose-600" : "text-neutral-500 active:text-neutral-900",
      )}
    >
      <span className="relative flex h-8 w-14 items-center justify-center">
        {isActive ? (
          <motion.span
            layoutId={indicatorId}
            transition={transition}
            className="absolute inset-0 rounded-full bg-rose-50"
          />
        ) : null}
        <Icon className="relative size-[22px]" {...iconProps} />
        <NavBadge
          count={badgeCount}
          className="absolute right-1.5 top-0 ring-2 ring-white"
        />
      </span>
      <span>
        {label}
        {accessibleBadge}
      </span>
    </Link>
  );
}