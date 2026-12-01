import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ApiError, isAbortError } from "@/lib/api/client";
import { fetchDiscoveryFeed, submitSwipe } from "@/lib/api/discover-api";
import type { DiscoveryProfileDTO } from "@/types/api";
import type { SwipeAction } from "@/types/swipe";

export interface ActiveMatch {
  matchId: string;
  profile: DiscoveryProfileDTO;
}

export interface DiscoverError {
  kind: "feed" | "swipe";
  message: string;
}

type FeedStatus = "loading" | "ready" | "error";

interface PendingSwipe {
  id: string;
  action: SwipeAction;
}

/** Server says this swipe is already stored (or the profile is gone): drop the card, no error. */
const SETTLED_ERROR_CODES: ReadonlySet<string> = new Set([
  "DUPLICATE_SWIPE",
  "TARGET_NOT_FOUND",
]);

export interface UseDiscoveryFeedResult {
  /** The deck as displayed. The card being submitted is hidden until the server confirms. */
  profiles: readonly DiscoveryProfileDTO[];
  isLoading: boolean;
  isExhausted: boolean;
  isSubmitting: boolean;
  error: DiscoverError | null;
  activeMatch: ActiveMatch | null;
  announcement: string;
  handleSwipe: (profileId: string, action: SwipeAction) => void;
  dismissMatchModal: () => void;
  dismissError: () => void;
  retryFeed: () => void;
}

function getMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

export function useDiscoveryFeed(): UseDiscoveryFeedResult {
  const [queue, setQueue] = useState<DiscoveryProfileDTO[]>([]);
  const [status, setStatus] = useState<FeedStatus>("loading");
  const [pending, setPending] = useState<PendingSwipe | null>(null);
  const [error, setError] = useState<DiscoverError | null>(null);
  const [activeMatch, setActiveMatch] = useState<ActiveMatch | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const inFlightIdRef = useRef<string | null>(null);
  const processedIdsRef = useRef<Set<string>>(new Set());

  const loadFeed = useCallback(async (signal?: AbortSignal): Promise<void> => {
    try {
      const fetched = await fetchDiscoveryFeed(signal);
      setQueue(
        fetched.filter((profile) => !processedIdsRef.current.has(profile.id)),
      );
      setError(null);
      setStatus("ready");
    } catch (caught) {
      if (isAbortError(caught)) return;
      setError({ kind: "feed", message: getMessage(caught) });
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadFeed(controller.signal);
    return () => controller.abort();
  }, [loadFeed]);

  const retryFeed = useCallback(() => {
    setStatus("loading");
    setError(null);
    setAnnouncement("");
    void loadFeed();
  }, [loadFeed]);

  const handleSwipe = useCallback(
    (profileId: string, action: SwipeAction) => {
      if (
        inFlightIdRef.current !== null ||
        processedIdsRef.current.has(profileId) ||
        activeMatch !== null
      ) {
        return;
      }

      const profile = queue.find((candidate) => candidate.id === profileId);
      if (!profile) return;

      inFlightIdRef.current = profileId;
      setPending({ id: profileId, action });
      setError(null);

      const settleProfile = () => {
        processedIdsRef.current.add(profileId);
        setQueue((current) =>
          current.filter((candidate) => candidate.id !== profileId),
        );
      };

      const run = async (): Promise<void> => {
        try {
          const result = await submitSwipe({ targetUserId: profileId, action });
          settleProfile();
          setAnnouncement(
            `${action === "LIKE" ? "Liked" : "Passed on"} ${profile.name}`,
          );
          if (result.isMatch) {
            setActiveMatch({ matchId: result.match.id, profile });
          }
        } catch (caught) {
          if (caught instanceof ApiError && SETTLED_ERROR_CODES.has(caught.code)) {
            settleProfile();
            return;
          }
          setError({
            kind: "swipe",
            message: `Couldn’t save your ${action === "LIKE" ? "like" : "pass"} on ${profile.name}. ${getMessage(caught)} Swipe again to retry.`,
          });
        } finally {
          inFlightIdRef.current = null;
          setPending(null);
        }
      };

      void run();
    },
    [activeMatch, queue],
  );

  const dismissMatchModal = useCallback(() => setActiveMatch(null), []);
  const dismissError = useCallback(() => setError(null), []);

  const deck = useMemo(
    () =>
      pending ? queue.filter((profile) => profile.id !== pending.id) : queue,
    [pending, queue],
  );

  return {
    profiles: deck,
    isLoading: status === "loading",
    isExhausted: status === "ready" && queue.length === 0,
    isSubmitting: pending !== null,
    error,
    activeMatch,
    announcement,
    handleSwipe,
    dismissMatchModal,
    dismissError,
    retryFeed,
  };
}