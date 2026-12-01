import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import type {
  ApiErrorCode,
  ApiFailure,
  ApiSuccess,
} from "@/types/api";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

export function jsonOk<T>(data: T, status = 200): NextResponse<ApiSuccess<T>> {
  return NextResponse.json(
    { success: true, data },
    { status, headers: NO_STORE_HEADERS },
  );
}

export function jsonPlain<T>(body: T, status = 200): NextResponse<T> {
  return NextResponse.json(body, { status, headers: NO_STORE_HEADERS });
}

export function jsonError(
  status: number,
  code: ApiErrorCode,
  message: string,
  details?: string,
): NextResponse<ApiFailure> {
  return NextResponse.json(
    {
      success: false,
      error: {
        code,
        message,
        ...(details !== undefined ? { details } : {}),
      },
    },
    { status, headers: NO_STORE_HEADERS },
  );
}

function devDetails(error: unknown): string | undefined {
  if (process.env.NODE_ENV === "production") return undefined;
  return error instanceof Error ? error.message : undefined;
}

export function handleRouteError(error: unknown): NextResponse<ApiFailure> {
  console.error("[api] request failed:", error);

  if (error instanceof Prisma.PrismaClientInitializationError) {
    return jsonError(
      503,
      "DATABASE_UNAVAILABLE",
      "The database is currently unavailable.",
      devDetails(error),
    );
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    return jsonError(
      500,
      "DATABASE_ERROR",
      "A database error occurred.",
      devDetails(error),
    );
  }

  return jsonError(
    500,
    "INTERNAL_ERROR",
    "Something went wrong.",
    devDetails(error),
  );
}