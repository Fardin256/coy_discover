import type { Prisma } from "@/generated/prisma/client";
import { parseInterests } from "@/lib/profile-mapper";
import type { DiscoveryProfileDTO } from "@/types/api";

export const FEED_PROFILE_SELECT = {
  id: true,
  name: true,
  age: true,
  photoUrl: true,
  bio: true,
  city: true,
  college: true,
  interestsJson: true,
} as const satisfies Prisma.ProfileSelect;

export type FeedProfileRow = Prisma.ProfileGetPayload<{
  select: typeof FEED_PROFILE_SELECT;
}>;

export function toDiscoveryProfileDTO(row: FeedProfileRow): DiscoveryProfileDTO {
  return {
    id: row.id,
    name: row.name,
    age: row.age,
    photoUrl: row.photoUrl,
    bio: row.bio,
    city: row.city,
    college: row.college,
    interests: parseInterests(row.interestsJson),
  };
}

export function toDiscoveryProfileDTOs(
  rows: readonly FeedProfileRow[],
): DiscoveryProfileDTO[] {
  return rows.map(toDiscoveryProfileDTO);
}