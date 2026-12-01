import { connection, type NextRequest, type NextResponse } from "next/server";
import { DEMO_USER_ID } from "@/constants/demo";
import { MAX_MATCHES_RETURNED } from "@/constants/matches";
import { handleRouteError, jsonError, jsonOk } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { MATCH_SELECT, toMatchItemDTOs } from "@/lib/serializers/matches";

export async function GET(): Promise<NextResponse> {
  try {
    await connection();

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

    const rows = await prisma.match.findMany({
      where: {
        OR: [{ userAId: DEMO_USER_ID }, { userBId: DEMO_USER_ID }],
      },
      select: MATCH_SELECT,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: MAX_MATCHES_RETURNED,
    });

    const matches = toMatchItemDTOs(rows, DEMO_USER_ID);
    return jsonOk({ matches, count: matches.length });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(request: NextRequest): Promise<NextResponse> {
  try {
    const matchId = request.nextUrl.searchParams.get("matchId")?.trim();
    if (!matchId) {
      return jsonError(400, "INVALID_QUERY", '"matchId" is required.');
    }

    const result = await prisma.match.deleteMany({
      where: {
        id: matchId,
        OR: [{ userAId: DEMO_USER_ID }, { userBId: DEMO_USER_ID }],
      },
    });

    if (result.count === 0) {
      return jsonError(404, "MATCH_NOT_FOUND", "Match not found.");
    }

    return jsonOk({ matchId });
  } catch (error) {
    return handleRouteError(error);
  }
}