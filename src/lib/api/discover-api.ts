import { MAX_FEED_LIMIT } from "@/constants/feed";
import { apiFetch, isRecord } from "@/lib/api/client";
import type {
  ApiSuccess,
  DiscoveryProfileDTO,
  FeedData,
  MatchesData,
  MatchedUserDTO,
  MatchItemDTO,
  SwipeMatchResponse,
  SwipeNoMatchResponse,
  UnmatchData,
} from "@/types/api";
import type { SwipeAction } from "@/types/swipe";

export interface SwipeRequestPayload {
  targetUserId: string;
  action: SwipeAction;
}

export type SwipeSuccessResponse = SwipeMatchResponse | SwipeNoMatchResponse;

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isDiscoveryProfile(value: unknown): value is DiscoveryProfileDTO {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.age === "number" &&
    typeof value.photoUrl === "string" &&
    typeof value.bio === "string" &&
    typeof value.city === "string" &&
    (value.college === null || typeof value.college === "string") &&
    isStringArray(value.interests)
  );
}

function isMatchedUser(value: unknown): value is MatchedUserDTO {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.age === "number" &&
    typeof value.photoUrl === "string" &&
    typeof value.bio === "string" &&
    typeof value.affiliation === "string" &&
    isStringArray(value.interests)
  );
}

function isMatchItem(value: unknown): value is MatchItemDTO {
  return (
    isRecord(value) &&
    typeof value.matchId === "string" &&
    typeof value.matchedAt === "string" &&
    isMatchedUser(value.user)
  );
}

function isFeedResponse(value: unknown): value is ApiSuccess<FeedData> {
  return (
    isRecord(value) &&
    value.success === true &&
    isRecord(value.data) &&
    Array.isArray(value.data.profiles) &&
    value.data.profiles.every(isDiscoveryProfile) &&
    typeof value.data.count === "number"
  );
}

function isMatchesResponse(value: unknown): value is ApiSuccess<MatchesData> {
  return (
    isRecord(value) &&
    value.success === true &&
    isRecord(value.data) &&
    Array.isArray(value.data.matches) &&
    value.data.matches.every(isMatchItem) &&
    typeof value.data.count === "number"
  );
}

function isSwipeSuccess(value: unknown): value is SwipeSuccessResponse {
  if (!isRecord(value) || value.success !== true) return false;
  if (value.isMatch === false) return true;
  return (
    value.isMatch === true &&
    isRecord(value.match) &&
    typeof value.match.id === "string" &&
    typeof value.match.createdAt === "string"
  );
}

function isUnmatchResponse(value: unknown): value is ApiSuccess<UnmatchData> {
  return (
    isRecord(value) &&
    value.success === true &&
    isRecord(value.data) &&
    typeof value.data.matchId === "string"
  );
}

export async function fetchDiscoveryFeed(
  signal?: AbortSignal,
): Promise<DiscoveryProfileDTO[]> {
  const response = await apiFetch(
    `/api/feed?limit=${MAX_FEED_LIMIT}`,
    isFeedResponse,
    { signal },
  );
  return response.data.profiles;
}

export function submitSwipe(
  payload: SwipeRequestPayload,
): Promise<SwipeSuccessResponse> {
  return apiFetch("/api/swipe", isSwipeSuccess, {
    method: "POST",
    body: payload,
  });
}

export async function fetchMutualMatches(
  signal?: AbortSignal,
): Promise<MatchItemDTO[]> {
  const response = await apiFetch("/api/matches", isMatchesResponse, { signal });
  return response.data.matches;
}

export async function deleteMatch(matchId: string): Promise<void> {
  await apiFetch(
    `/api/matches?matchId=${encodeURIComponent(matchId)}`,
    isUnmatchResponse,
    { method: "DELETE" },
  );
}