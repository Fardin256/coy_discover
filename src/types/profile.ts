export type SwipeDirection = "LIKE" | "PASS";

/** Shape application code consumes. Interests are always a real array. */
export interface UserProfile {
  id: string;
  name: string;
  age: number;
  photoUrl: string;
  bio: string;
  city: string;
  college: string | null;
  interests: string[];
  pronouns?: string | null;
  occupation?: string | null;
  lookingFor?: string | null;
  distanceKm?: number | null;
  isVerified?: boolean;
}

/** Persistence shape of a profile row (interests still JSON-encoded). */
export interface ProfileRecord {
  id: string;
  name: string;
  age: number;
  photoUrl: string;
  bio: string;
  city: string;
  college: string | null;
  interestsJson: string;
}

/** One candidate as authored in the seed dataset. */
export interface SeedProfileInput {
  id: string;
  name: string;
  age: number;
  photoUrl: string;
  bio: string;
  city: string;
  college: string | null;
  interests: readonly string[];
  /** When true, the seed creates an inbound LIKE from this profile to the demo user. */
  hasLikedDemoUser: boolean;
}

export type SeedDemoUserInput = Omit<SeedProfileInput, "hasLikedDemoUser">;