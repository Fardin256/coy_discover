export type ApiErrorCode =
  | "INVALID_QUERY"
  | "INVALID_JSON"
  | "INVALID_BODY"
  | "SELF_SWIPE_NOT_ALLOWED"
  | "DEMO_USER_NOT_FOUND"
  | "TARGET_NOT_FOUND"
  | "DUPLICATE_SWIPE"
  | "MATCH_NOT_FOUND"
  | "DATABASE_UNAVAILABLE"
  | "DATABASE_ERROR"
  | "INTERNAL_ERROR";

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiErrorBody {
  code: ApiErrorCode;
  message: string;
  details?: string;
}

export interface ApiFailure {
  success: false;
  error: ApiErrorBody;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

/** The only profile fields that ever leave the feed endpoint. */
export interface DiscoveryProfileDTO {
  id: string;
  name: string;
  age: number;
  photoUrl: string;
  bio: string;
  city: string;
  college: string | null;
  interests: string[];
}

export interface FeedData {
  profiles: DiscoveryProfileDTO[];
  count: number;
}

export type FeedResponse = ApiResponse<FeedData>;

export interface SwipeMatchDTO {
  id: string;
  createdAt: string;
}

export interface SwipeMatchResponse {
  success: true;
  isMatch: true;
  match: SwipeMatchDTO;
}

export interface SwipeNoMatchResponse {
  success: true;
  isMatch: false;
}

export type SwipeResponse =
  | SwipeMatchResponse
  | SwipeNoMatchResponse
  | ApiFailure;

export interface MatchedUserDTO {
  id: string;
  name: string;
  age: number;
  photoUrl: string;
  bio: string;
  affiliation: string;
  interests: string[];
}

export interface MatchItemDTO {
  matchId: string;
  /** ISO-8601 timestamp */
  matchedAt: string;
  user: MatchedUserDTO;
}

export interface MatchesData {
  matches: MatchItemDTO[];
  count: number;
}

export type MatchesResponse = ApiResponse<MatchesData>;

export interface UnmatchData {
  matchId: string;
}

export type UnmatchResponse = ApiResponse<UnmatchData>;