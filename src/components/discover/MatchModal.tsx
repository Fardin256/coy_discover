"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import Link from "next/link";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from "motion/react";
import { Heart, Sparkles, X } from "lucide-react";
import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { MatchParticipant } from "@/types/match";

export type { MatchParticipant };

export interface MatchModalProps {
  isOpen: boolean;
  currentUser: MatchParticipant;
  matchedUser: MatchParticipant | null;
  matchId?: string;
  onClose: () => void;
  onViewMatches?: () => void;
}

const SPRING = { type: "spring", stiffness: 320, damping: 26 } as const;

const FOCUSABLE_SELECTOR = "a[href], button:not([disabled])";

const FALLBACK_MESH = [
  "radial-gradient(120% 80% at 15% 10%, #fecdd3 0%, transparent 55%)",
  "radial-gradient(100% 70% at 90% 30%, #cbd5e1 0%, transparent 60%)",
  "radial-gradient(120% 90% at 50% 100%, #fda4af 0%, transparent 60%)",
].join(", ");

const PRIMARY_BUTTON_CLASSES =
  "inline-flex w-full items-center justify-center rounded-full bg-rose-500 px-6 py-3 text-sm font-medium text-white shadow-[0_8px_20px_rgba(244,63,94,0.35)] outline-none transition-colors hover:bg-rose-600 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2";

interface AccentConfig {
  id: string;
  left: string;
  top: string;
  delay: number;
  duration: number;
  icon: "sparkle" | "heart";
}

const ACCENTS: readonly AccentConfig[] = [
  { id: "accent-1", left: "12%", top: "26%", delay: 0.7, duration: 2.8, icon: "sparkle" },
  { id: "accent-2", left: "86%", top: "22%", delay: 1.1, duration: 3.1, icon: "heart" },
  { id: "accent-3", left: "22%", top: "40%", delay: 1.6, duration: 2.6, icon: "heart" },
  { id: "accent-4", left: "78%", top: "42%", delay: 0.9, duration: 3.0, icon: "sparkle" },
  { id: "accent-5", left: "50%", top: "10%", delay: 1.4, duration: 2.9, icon: "sparkle" },
];

/* ---------- Portrait ---------- */

interface PortraitProps {
  participant: MatchParticipant;
  side: "left" | "right";
}

function Portrait({ participant, side }: PortraitProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const src = participant.photoUrl?.trim() ?? "";
  const showFallback = src.length === 0 || failedSrc === src;
  const tilt = side === "left" ? -6 : 6;
  const offsetX = side === "left" ? -72 : 72;

  return (
    <motion.div
      initial={{ x: offsetX, opacity: 0, rotate: tilt * 2 }}
      animate={{ x: 0, opacity: 1, rotate: tilt }}
      transition={{ ...SPRING, delay: side === "left" ? 0.12 : 0.2 }}
      className="relative size-28 overflow-hidden rounded-full bg-neutral-100 shadow-xl ring-4 ring-white sm:size-32"
    >
      {showFallback ? (
        <div
          role="img"
          aria-label={participant.name}
          style={{ backgroundImage: FALLBACK_MESH }}
          className="flex size-full items-center justify-center text-3xl font-semibold text-rose-500"
        >
          {getInitials(participant.name)}
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={participant.name}
          draggable={false}
          decoding="async"
          onError={() => setFailedSrc(src)}
          className="size-full select-none object-cover"
        />
      )}
    </motion.div>
  );
}

/* ---------- Celebration accents ---------- */

function FloatingAccent({ accent }: { accent: AccentConfig }) {
  const Icon = accent.icon === "heart" ? Heart : Sparkles;

  return (
    <motion.span
      aria-hidden
      style={{ left: accent.left, top: accent.top }}
      initial={{ opacity: 0, y: 0, scale: 0.6 }}
      animate={{ opacity: [0, 0.85, 0], y: [0, -26], scale: [0.6, 1, 0.8] }}
      transition={{
        duration: accent.duration,
        delay: accent.delay,
        repeat: Infinity,
        ease: "easeOut",
      }}
      className="pointer-events-none absolute text-rose-300"
    >
      <Icon className={cn("size-4", accent.icon === "heart" && "fill-current")} />
    </motion.span>
  );
}

/* ---------- Modal content ---------- */

interface MatchModalContentProps {
  currentUser: MatchParticipant;
  matchedUser: MatchParticipant;
  matchId?: string;
  onClose: () => void;
  onViewMatches?: () => void;
}

function MatchModalContent({
  currentUser,
  matchedUser,
  matchId,
  onClose,
  onViewMatches,
}: MatchModalContentProps) {
  const reduceMotion = useReducedMotion() === true;
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    document.body.style.overflow = "hidden";
    dialogRef.current
      ?.querySelector<HTMLElement>("[data-autofocus]")
      ?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleTrapFocus = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;

    const nodes = Array.from(
      dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR) ?? [],
    );
    const first = nodes[0];
    const last = nodes.at(-1);
    if (!first || !last) return;

    const active = document.activeElement;
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      onKeyDown={handleTrapFocus}
      className="fixed inset-0 z-50 flex items-center justify-center overscroll-contain bg-neutral-950/70 p-6 backdrop-blur-md"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <motion.div
          initial={{ opacity: 0.3, scale: 1 }}
          animate={
            reduceMotion
              ? { opacity: 0.4, scale: 1 }
              : { opacity: [0.3, 0.6, 0.3], scale: [1, 1.08, 1] }
          }
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
          }
          className="size-[34rem] max-w-full rounded-full bg-[radial-gradient(closest-side,rgba(244,63,94,0.4),transparent)]"
        />
      </div>

      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        data-match-id={matchId}
        initial={{ opacity: 0, scale: 0.92, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={SPRING}
        className="relative w-full max-w-sm rounded-3xl bg-white px-6 pb-7 pt-10 text-center shadow-[0_32px_80px_rgba(0,0,0,0.35)] sm:px-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close match modal"
          className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-full text-neutral-400 outline-none transition-colors hover:bg-neutral-100 hover:text-neutral-700 focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          <X aria-hidden className="size-5" />
        </button>

        {reduceMotion
          ? null
          : ACCENTS.map((accent) => (
              <FloatingAccent key={accent.id} accent={accent} />
            ))}

        <div className="relative mx-auto mb-8 w-fit">
          <div className="flex -space-x-4">
            <Portrait participant={currentUser} side="left" />
            <Portrait participant={matchedUser} side="right" />
          </div>
          <motion.span
            aria-hidden
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ ...SPRING, delay: 0.45 }}
            className="absolute left-1/2 top-1/2 z-10 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-rose-500 text-white shadow-lg ring-4 ring-white"
          >
            <Heart className="size-5 fill-current" />
          </motion.span>
        </div>

        <motion.h2
          id={titleId}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.38 }}
          className="text-4xl font-semibold tracking-tight"
        >
          <span className="bg-linear-to-r from-rose-500 via-pink-500 to-rose-400 bg-clip-text text-transparent">
            It’s a Match!
          </span>
        </motion.h2>

        <motion.p
          id={descriptionId}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.46 }}
          className="mt-3 text-sm leading-relaxed text-neutral-500 sm:text-base"
        >
          You and {matchedUser.name} liked each other.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.54 }}
          className="mt-8 flex flex-col gap-2.5"
        >
          {onViewMatches ? (
            <button
              type="button"
              data-autofocus
              onClick={onViewMatches}
              className={PRIMARY_BUTTON_CLASSES}
            >
              View Matches
            </button>
          ) : (
            <Link href="/matches" data-autofocus className={PRIMARY_BUTTON_CLASSES}>
              View Matches
            </Link>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex w-full items-center justify-center rounded-full border border-neutral-200 bg-white px-6 py-3 text-sm font-medium text-neutral-700 outline-none transition-colors hover:bg-neutral-50 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
          >
            Keep Discovering
          </button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/* ---------- Public component ---------- */

export function MatchModal({
  isOpen,
  currentUser,
  matchedUser,
  matchId,
  onClose,
  onViewMatches,
}: MatchModalProps) {
  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isOpen && matchedUser ? (
          <MatchModalContent
            key="match-modal"
            currentUser={currentUser}
            matchedUser={matchedUser}
            matchId={matchId}
            onClose={onClose}
            onViewMatches={onViewMatches}
          />
        ) : null}
      </AnimatePresence>
    </MotionConfig>
  );
}