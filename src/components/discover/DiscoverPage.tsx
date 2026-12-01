"use client";

import { useCallback, useRef } from "react";
import { CircleAlert } from "lucide-react";
import { MatchModal } from "@/components/discover/MatchModal";
import {
  SwipeCardStack,
  type SwipeCardStackHandle,
} from "@/components/discover/SwipeCardStack";
import { SwipeControls } from "@/components/discover/SwipeControls";
import { EmptyState } from "@/components/ui/EmptyState";
import { Loading } from "@/components/ui/Loading";
import { DEMO_USER_PARTICIPANT } from "@/constants/demo";
import { useDiscoveryFeed } from "@/hooks/useDiscoveryFeed";

const DECK_FRAME_CLASSES =
  "mx-auto h-[min(calc(100dvh-20rem),640px)] min-h-[22rem] max-w-[400px]";

function SwipeErrorBanner({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex w-full max-w-[400px] items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
    >
      <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      <p className="flex-1 leading-relaxed">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        className="text-xs font-medium text-rose-700/80 underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-rose-500"
      >
        Dismiss
      </button>
    </div>
  );
}

export function DiscoverPage() {
  const stackRef = useRef<SwipeCardStackHandle>(null);
  const {
    profiles,
    isLoading,
    isExhausted,
    isSubmitting,
    error,
    activeMatch,
    announcement,
    handleSwipe,
    dismissMatchModal,
    dismissError,
    retryFeed,
  } = useDiscoveryFeed();

  const handlePass = useCallback(() => stackRef.current?.swipe("PASS"), []);
  const handleLike = useCallback(() => stackRef.current?.swipe("LIKE"), []);

  const feedError = error?.kind === "feed" ? error : null;
  const swipeError = error?.kind === "swipe" ? error : null;
  const showDeck = !isLoading && feedError === null;
  const controlsDisabled =
    !showDeck ||
    isSubmitting ||
    profiles.length === 0 ||
    activeMatch !== null;

  return (
    <section
      aria-label="Discover"
      aria-busy={isLoading}
      className="flex flex-1 flex-col items-center justify-center gap-6 bg-[radial-gradient(60%_50%_at_50%_45%,rgba(244,63,94,0.07),transparent_70%)] px-4 py-4 md:py-8"
    >
      {swipeError ? (
        <SwipeErrorBanner message={swipeError.message} onDismiss={dismissError} />
      ) : null}

      {isLoading ? <Loading variant="profile-card" /> : null}

      {feedError ? (
        <EmptyState
          variant="error"
          title="Couldn’t load profiles"
          description={feedError.message}
          onAction={retryFeed}
          className={DECK_FRAME_CLASSES}
        />
      ) : null}

      {showDeck ? (
        <SwipeCardStack
          ref={stackRef}
          profiles={profiles}
          onSwipe={handleSwipe}
          isLocked={isSubmitting || activeMatch !== null}
          isEmpty={isExhausted}
          emptyState={
            <EmptyState
              variant="no-profiles"
              onAction={retryFeed}
              enterDelay={0.2}
              className="absolute inset-0"
            />
          }
        />
      ) : null}

      <SwipeControls
        onPass={handlePass}
        onLike={handleLike}
        disabled={controlsDisabled}
      />

      <MatchModal
        isOpen={activeMatch !== null}
        currentUser={DEMO_USER_PARTICIPANT}
        matchedUser={activeMatch?.profile ?? null}
        matchId={activeMatch?.matchId}
        onClose={dismissMatchModal}
      />

      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </section>
  );
}