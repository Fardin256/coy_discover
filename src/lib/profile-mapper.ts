import type { ProfileRecord, UserProfile } from "@/types/profile";

export function serializeInterests(interests: readonly string[]): string {
  return JSON.stringify(interests);
}

export function parseInterests(json: string): string[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  const items: unknown[] = parsed;
  return items.filter((item): item is string => typeof item === "string");
}

export function toUserProfile(record: ProfileRecord): UserProfile {
  return {
    id: record.id,
    name: record.name,
    age: record.age,
    photoUrl: record.photoUrl,
    bio: record.bio,
    city: record.city,
    college: record.college,
    interests: parseInterests(record.interestsJson),
  };
}