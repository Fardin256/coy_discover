"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { MotionConfig, motion } from "motion/react";
import {
  CircleAlert,
  Compass,
  HeartHandshake,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type EmptyStatePresetVariant = "no-profiles" | "no-matches" | "error";
export type EmptyStateVariant = EmptyStatePresetVariant | "custom";

type EmptyStateTone = "rose" | "amber";

interface PresetConfig {
  icon: LucideIcon;
  tone: EmptyStateTone;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}

const PRESETS: Record<EmptyStatePresetVariant, PresetConfig> = {
  "no-profiles": {
    icon: Compass,
    tone: "rose",
    title: "You’ve seen everyone nearby",
    description: "That’s everyone for now. Check back soon for new profiles.",
    actionLabel: "Check for new profiles",
  },
  "no-matches": {
    icon: HeartHandshake,
    tone: "rose",
    title: "No mutual matches yet",
    description:
      "When you and someone else both like each other, you’ll see them here.",
    actionLabel: "Back to Discover",
    actionHref: "/discover",
  },
  error: {
    icon: CircleAlert,
    tone: "amber",
    title: "Something went wrong",
    description: "We couldn’t load this just now. Please try again.",
    actionLabel: "Try Again",
  },
};

const TONE_CLASSES: Record<EmptyStateTone, string> = {
  rose: "bg-rose-50 text-rose-500 ring-rose-100",
  amber: "bg-amber-50 text-amber-600 ring-amber-100",
};

const ACTION_CLASSES =
  "mt-7 inline-flex items-center justify-center rounded-full bg-rose-500 px-5 py-2.5 text-sm font-medium text-white shadow-[0_6px_16px_rgba(244,63,94,0.3)] outline-none transition-colors hover:bg-rose-600 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2";

interface EmptyStateBaseProps {
  description?: string;
  icon?: LucideIcon;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
  /** Seconds to wait before the entrance animation starts. */
  enterDelay?: number;
  className?: string;
}

interface PresetEmptyStateProps extends EmptyStateBaseProps {
  variant: EmptyStatePresetVariant;
  title?: string;
}

interface CustomEmptyStateProps extends EmptyStateBaseProps {
  variant?: "custom";
  title: string;
}

export type EmptyStateProps = PresetEmptyStateProps | CustomEmptyStateProps;

function getPreset(variant: EmptyStateVariant | undefined): PresetConfig | null {
  if (variant === undefined || variant === "custom") return null;
  return PRESETS[variant];
}

export function EmptyState(props: EmptyStateProps) {
  const {
    variant,
    title,
    description,
    icon,
    actionLabel,
    onAction,
    actionHref,
    enterDelay = 0,
    className,
  } = props;

  const preset = getPreset(variant);
  const Icon = icon ?? preset?.icon ?? Sparkles;
  const tone = preset?.tone ?? "rose";
  const resolvedTitle = title ?? preset?.title ?? "";
  const resolvedDescription = description ?? preset?.description;
  const label = actionLabel ?? preset?.actionLabel;
  const href = actionHref ?? (onAction ? undefined : preset?.actionHref);

  let action: ReactNode = null;
  if (label) {
    if (href) {
      action = (
        <Link href={href} className={ACTION_CLASSES}>
          {label}
        </Link>
      );
    } else if (onAction) {
      action = (
        <button type="button" onClick={onAction} className={ACTION_CLASSES}>
          {label}
        </button>
      );
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        role={variant === "error" ? "alert" : "status"}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: enterDelay, ease: "easeOut" }}
        className={cn(
          "flex w-full flex-col items-center justify-center rounded-3xl border border-neutral-200/80 bg-white px-8 py-12 text-center shadow-[0_8px_30px_rgba(0,0,0,0.05)]",
          className,
        )}
      >
        <span
          aria-hidden
          className={cn(
            "mb-6 flex size-14 items-center justify-center rounded-full ring-1",
            TONE_CLASSES[tone],
          )}
        >
          <Icon className="size-6" strokeWidth={1.75} />
        </span>

        <h2 className="text-xl font-semibold tracking-tight text-neutral-900 md:text-2xl">
          {resolvedTitle}
        </h2>

        {resolvedDescription ? (
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-neutral-500 md:text-base">
            {resolvedDescription}
          </p>
        ) : null}

        {action}
      </motion.div>
    </MotionConfig>
  );
}