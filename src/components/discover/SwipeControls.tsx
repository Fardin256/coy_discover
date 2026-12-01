"use client";

import { useEffect } from "react";
import { motion, type Transition } from "motion/react";
import { Heart, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SwipeControlsProps {
  onPass: () => void;
  onLike: () => void;
  disabled?: boolean;
  enableKeyboardShortcuts?: boolean;
  className?: string;
}

type ActionTone = "pass" | "like";

const SPRING: Transition = { type: "spring", stiffness: 420, damping: 18 };

const TONE_CLASSES: Record<ActionTone, string> = {
  pass: "text-rose-500 hover:bg-rose-50 focus-visible:ring-rose-500",
  like: "text-emerald-500 hover:bg-emerald-50 focus-visible:ring-emerald-500",
};

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  );
}

interface ActionButtonProps {
  label: string;
  shortcut: string;
  shortcutKey: string;
  icon: LucideIcon;
  tone: ActionTone;
  disabled: boolean;
  onClick: () => void;
}

function ActionButton({
  label,
  shortcut,
  shortcutKey,
  icon: Icon,
  tone,
  disabled,
  onClick,
}: ActionButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-keyshortcuts={shortcutKey}
      title={`${label} (${shortcut})`}
      whileHover={disabled ? undefined : { scale: 1.08 }}
      whileTap={disabled ? undefined : { scale: 0.92 }}
      transition={SPRING}
      className={cn(
        "flex size-16 items-center justify-center rounded-full border border-neutral-200/80 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.08)] outline-none transition-colors",
        "focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-50",
        "disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:bg-white",
        TONE_CLASSES[tone],
      )}
    >
      <Icon aria-hidden className="size-7" strokeWidth={2.5} />
    </motion.button>
  );
}

export function SwipeControls({
  onPass,
  onLike,
  disabled = false,
  enableKeyboardShortcuts = true,
  className,
}: SwipeControlsProps) {
  useEffect(() => {
    if (!enableKeyboardShortcuts || disabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) {
        return;
      }
      if (isTypingTarget(event.target)) return;

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        onPass();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        onLike();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [disabled, enableKeyboardShortcuts, onLike, onPass]);

  return (
    <div
      role="group"
      aria-label="Swipe actions"
      className={cn("flex items-center justify-center gap-6", className)}
    >
      <ActionButton
        label="Pass"
        shortcut="Left arrow"
        shortcutKey="ArrowLeft"
        icon={X}
        tone="pass"
        disabled={disabled}
        onClick={onPass}
      />
      <ActionButton
        label="Like"
        shortcut="Right arrow"
        shortcutKey="ArrowRight"
        icon={Heart}
        tone="like"
        disabled={disabled}
        onClick={onLike}
      />
    </div>
  );
}