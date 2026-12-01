import type { NextRequest, NextResponse } from "next/server";
import {
  DEFAULT_FEED_LIMIT,
  MAX_FEED_LIMIT,
  MIN_FEED_LIMIT,
} from "@/constants/feed";
import { DEMO_USER_ID } from "@/constants/demo";
import { handleRouteError, jsonError, jsonOk } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import {
  FEED_PROFILE_SELECT,
  toDiscoveryProfileDTOs,
} from "@/lib/serializers/feed";

/** Returns the clamped limit, or null when the value is not an integer. */
function parseLimit(raw: string | null): number | null {
  if (raw === null || raw.trim() === "") return DEFAULT_FEED_LIMIT;

  const trimmed = raw.trim();
  if (!/^-?\d+$/.test(trimmed)) return null;

  const parsed = Number.parseInt(trimmed, 10);
  return Math.min(Math.max(parsed, MIN_FEED_LIMIT), MAX_FEED_LIMIT);
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const limit = parseLimit(request.nextUrl.searchParams.get("limit"));
    if (limit === null) {
      return jsonError(
        400,
        "INVALID_QUERY",
        `"limit" must be an integer between ${MIN_FEED_LIMIT} and ${MAX_FEED_LIMIT}.`,
      );
    }

    const demoUser = await prisma.profile.findUnique({
      where: { id: DEMO_USER_ID },
      select: { id: true },
    });
    if (!demoUser) {
      return jsonError(
        404,
        "DEMO_USER_NOT_FOUND",
        "Demo user not found. Run `npx prisma db seed` to initialize the database.",
      );
    }

    const rows = await prisma.profile.findMany({
      where: {
        id: { not: DEMO_USER_ID },
        swipesReceived: { none: { fromId: DEMO_USER_ID } },
      },
      select: FEED_PROFILE_SELECT,
      orderBy: { id: "asc" },
      take: limit,
    });

    const profiles = toDiscoveryProfileDTOs(rows);
    return jsonOk({ profiles, count: profiles.length });
  } catch (error) {
    return handleRouteError(error);
  }
}