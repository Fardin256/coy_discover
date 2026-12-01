import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, isAbortError } from "@/lib/api/client";
import { deleteMatch, fetchMutualMatches } from "@/lib/api/discover-api";
import type { MatchItemDTO } from "@/types/api";

type MatchesStatus = "loading" | "ready" | "error";

export interface UseMatchesResult {
  matches: readonly MatchItemDTO[];
  isLoading: boolean;
  error: string | null;
  retry: () => void;
  removingId: string | null;
  actionError: string | null;
  removeMatch: (matchId: string) => void;
  dismissActionError: () => void;
}

function getMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

export function useMatches(): UseMatchesResult {
  const [matches, setMatches] = useState<MatchItemDTO[]>([]);
  const [status, setStatus] = useState<MatchesStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const removingRef = useRef<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    void fetchMutualMatches(controller.signal).then(
      (fetched) => {
        setMatches(fetched);
        setError(null);
        setStatus("ready");
      },
      (caught: unknown) => {
        if (isAbortError(caught)) return;
        setError(getMessage(caught));
        setStatus("error");
      },
    );

    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => {
    setStatus("loading");
    setError(null);
    setAttempt((current) => current + 1);
  }, []);

  const removeMatch = useCallback((matchId: string) => {
    if (removingRef.current !== null) return;

    removingRef.current = matchId;
    setRemovingId(matchId);
    setActionError(null);

    const dropFromList = () =>
      setMatches((current) =>
        current.filter((match) => match.matchId !== matchId),
      );

    const run = async (): Promise<void> => {
      try {
        await deleteMatch(matchId);
        dropFromList();
      } catch (caught) {
        if (caught instanceof ApiError && caught.code === "MATCH_NOT_FOUND") {
          dropFromList();
          return;
        }
        setActionError(`Couldn’t remove that match. ${getMessage(caught)}`);
      } finally {
        removingRef.current = null;
        setRemovingId(null);
      }
    };

    void run();
  }, []);

  const dismissActionError = useCallback(() => setActionError(null), []);

  return {
    matches,
    isLoading: status === "loading",
    error,
    retry,
    removeMatch,
    removingId,
    actionError,
    dismissActionError,
  };
}