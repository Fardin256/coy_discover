import type { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { DEMO_USER_ID } from "@/constants/demo";
import { handleRouteError, jsonError, jsonPlain } from "@/lib/api-response";
import { canonicalizeUserPair } from "@/lib/match-utils";
import { prisma } from "@/lib/prisma";
import { parseSwipeRequest } from "@/lib/validations/swipe";
import type { SwipeMatchDTO, SwipeMatchResponse, SwipeNoMatchResponse } from "@/types/api";
import type { SwipeAction } from "@/types/swipe";

type SwipeOutcome =
  | { isMatch: false }
  | { isMatch: true; match: SwipeMatchDTO };

type SwipeTransactionResult =
  | { kind: "duplicate" }
  | { kind: "recorded"; outcome: SwipeOutcome };

function hasPrismaCode(error: unknown, code: string): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === code
  );
}

async function recordSwipe(
  targetId: string,
  action: SwipeAction,
): Promise<SwipeTransactionResult> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.swipe.findUnique({
      where: { fromId_toId: { fromId: DEMO_USER_ID, toId: targetId } },
      select: { id: true },
    });
    if (existing) {
      return { kind: "duplicate" };
    }

    await tx.swipe.create({
      data: { fromId: DEMO_USER_ID, toId: targetId, direction: action },
    });

    if (action === "PASS") {
      return { kind: "recorded", outcome: { isMatch: false } };
    }

    const reciprocalLike = await tx.swipe.findFirst({
      where: { fromId: targetId, toId: DEMO_USER_ID, direction: "LIKE" },
      select: { id: true },
    });
    if (!reciprocalLike) {
      return { kind: "recorded", outcome: { isMatch: false } };
    }

    const pair = canonicalizeUserPair(DEMO_USER_ID, targetId);
    const match = await tx.match.upsert({
      where: { userAId_userBId: pair },
      create: pair,
      update: {},
      select: { id: true, createdAt: true },
    });

    return {
      kind: "recorded",
      outcome: {
        isMatch: true,
        match: { id: match.id, createdAt: match.createdAt.toISOString() },
      },
    };
  });
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return jsonError(400, "INVALID_JSON", "Request body must be valid JSON.");
    }

    const parsed = parseSwipeRequest(body);
    if (!parsed.ok) {
      return jsonError(400, "INVALID_BODY", "Invalid request body.", parsed.message);
    }

    const { targetUserId, action } = parsed.data;

    if (targetUserId === DEMO_USER_ID) {
      return jsonError(
        400,
        "SELF_SWIPE_NOT_ALLOWED",
        "You can't swipe on your own profile.",
      );
    }

    const existingProfiles = await prisma.profile.findMany({
      where: { id: { in: [DEMO_USER_ID, targetUserId] } },
      select: { id: true },
    });
    const existingIds = new Set(existingProfiles.map((profile) => profile.id));

    if (!existingIds.has(DEMO_USER_ID)) {
      return jsonError(
        404,
        "DEMO_USER_NOT_FOUND",
        "Demo user not found. Run `npx prisma db seed` to initialize the database.",
      );
    }
    if (!existingIds.has(targetUserId)) {
      return jsonError(404, "TARGET_NOT_FOUND", "Profile not found.");
    }

    const result = await recordSwipe(targetUserId, action);

    if (result.kind === "duplicate") {
      return jsonError(
        409,
        "DUPLICATE_SWIPE",
        "You have already swiped on this profile.",
      );
    }

    const responseBody: SwipeMatchResponse | SwipeNoMatchResponse =
      result.outcome.isMatch
        ? { success: true, isMatch: true, match: result.outcome.match }
        : { success: true, isMatch: false };

    return jsonPlain(responseBody, 201);
  } catch (error) {
    if (hasPrismaCode(error, "P2002")) {
      return jsonError(
        409,
        "DUPLICATE_SWIPE",
        "You have already swiped on this profile.",
      );
    }
    if (hasPrismaCode(error, "P2025") || hasPrismaCode(error, "P2003")) {
      return jsonError(404, "TARGET_NOT_FOUND", "Profile not found.");
    }
    return handleRouteError(error);
  }
}