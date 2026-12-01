import type { Prisma } from "@/generated/prisma/client";
import { parseInterests } from "@/lib/profile-mapper";
import {
  FEED_PROFILE_SELECT,
  type FeedProfileRow,
} from "@/lib/serializers/feed";
import type { MatchItemDTO, MatchedUserDTO } from "@/types/api";

export const MATCH_SELECT = {
  id: true,
  createdAt: true,
  userA: { select: FEED_PROFILE_SELECT },
  userB: { select: FEED_PROFILE_SELECT },
} as const satisfies Prisma.MatchSelect;

export type MatchRow = Prisma.MatchGetPayload<{
  select: typeof MATCH_SELECT;
}>;

function buildAffiliation(city: string, college: string | null): string {
  const cityName = city.trim();
  const collegeName = college?.trim() ?? "";

  if (collegeName && cityName) return `${collegeName}, ${cityName}`;
  return collegeName || cityName;
}

function toMatchedUserDTO(row: FeedProfileRow): MatchedUserDTO {
  return {
    id: row.id,
    name: row.name,
    age: row.age,
    photoUrl: row.photoUrl,
    bio: row.bio,
    affiliation: buildAffiliation(row.city, row.college),
    interests: parseInterests(row.interestsJson),
  };
}

/** Returns null for a malformed row (self-match, or the viewer is on neither side). */
export function toMatchItemDTO(
  row: MatchRow,
  viewerId: string,
): MatchItemDTO | null {
  if (row.userA.id === row.userB.id) return null;

  const counterpart =
    row.userA.id === viewerId
      ? row.userB
      : row.userB.id === viewerId
        ? row.userA
        : null;
  if (!counterpart) return null;

  return {
    matchId: row.id,
    matchedAt: row.createdAt.toISOString(),
    user: toMatchedUserDTO(counterpart),
  };
}

export function toMatchItemDTOs(
  rows: readonly MatchRow[],
  viewerId: string,
): MatchItemDTO[] {
  return rows.flatMap((row) => {
    const item = toMatchItemDTO(row, viewerId);
    return item ? [item] : [];
  });
}