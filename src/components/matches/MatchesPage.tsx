"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { CircleAlert } from "lucide-react";
import { MatchCard } from "@/components/matches/MatchCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Loading } from "@/components/ui/Loading";
import { useMatches } from "@/hooks/useMatches";

const GRID_CLASSES =
  "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
const MAX_STAGGER_STEPS = 8;
const STAGGER_STEP_S = 0.05;

export function MatchesPage() {
  const {
    matches,
    isLoading,
    error,
    retry,
    removingId,
    actionError,
    removeMatch,
    dismissActionError,
  } = useMatches();

  const hasError = !isLoading && error !== null;
  const isEmpty = !isLoading && error === null && matches.length === 0;
  const hasMatches = !isLoading && error === null && matches.length > 0;

  const subtitle = isLoading
    ? "Loading your matches…"
    : hasError
      ? "Something went wrong."
      : matches.length === 0
        ? "Nobody here yet."
        : `${matches.length === 1 ? "Someone likes" : "People like"} you back.`;

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-busy={isLoading}
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:px-6 md:py-10"
      >
        <header className="mb-8">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-rose-500">
            Matches
          </p>
          <div className="mt-2 flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 md:text-3xl">
              Your Matches
            </h1>
            {hasMatches ? (
              <span
                aria-label={`${matches.length} ${matches.length === 1 ? "match" : "matches"}`}
                className="rounded-full bg-rose-50 px-2.5 py-0.5 text-sm font-medium text-rose-600 ring-1 ring-inset ring-rose-100"
              >
                {matches.length}
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-neutral-500 md:text-base">{subtitle}</p>
        </header>

        {actionError ? (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            <p className="flex-1 leading-relaxed">{actionError}</p>
            <button
              type="button"
              onClick={dismissActionError}
              className="text-xs font-medium text-rose-700/80 underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              Dismiss
            </button>
          </div>
        ) : null}

        {isLoading ? <Loading variant="matches-grid" /> : null}

        {hasError ? (
          <EmptyState
            variant="error"
            title="Couldn’t load matches"
            description={error ?? undefined}
            onAction={retry}
            className="mx-auto max-w-md"
          />
        ) : null}

        {isEmpty ? (
          <EmptyState variant="no-matches" className="mx-auto max-w-md" />
        ) : null}

        {hasMatches ? (
          <ul className={GRID_CLASSES}>
            <AnimatePresence mode="popLayout">
              {matches.map((match, index) => (
                <motion.li
                  key={match.matchId}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: {
                      duration: 0.38,
                      ease: "easeOut",
                      delay: Math.min(index, MAX_STAGGER_STEPS) * STAGGER_STEP_S,
                    },
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.95,
                    transition: { duration: 0.2 },
                  }}
                  transition={{
                    layout: { type: "spring", stiffness: 350, damping: 30 },
                  }}
                >
                  <MatchCard
                    match={match}
                    isRemoving={removingId === match.matchId}
                    onUnmatch={removeMatch}
                  />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        ) : null}
      </section>
    </MotionConfig>
  );
}