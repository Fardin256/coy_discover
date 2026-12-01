export interface CanonicalUserPair {
  userAId: string;
  userBId: string;
}

/**
 * Orders two user ids lexicographically so a match between the same two
 * people always has exactly one canonical row: (A, B), never (B, A).
 */
export function canonicalizeUserPair(
  userA: string,
  userB: string,
): CanonicalUserPair {
  if (userA === userB) {
    throw new Error("A match requires two different users.");
  }

  return userA < userB
    ? { userAId: userA, userBId: userB }
    : { userAId: userB, userBId: userA };
}