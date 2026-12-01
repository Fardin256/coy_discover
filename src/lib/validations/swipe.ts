import { z } from "zod";

export const swipeRequestSchema = z.object({
  targetUserId: z.string().trim().min(1, "must not be empty").max(64),
  action: z.enum(["LIKE", "PASS"]),
});

export type SwipeInput = z.infer<typeof swipeRequestSchema>;

export type SwipeParseResult =
  | { ok: true; data: SwipeInput }
  | { ok: false; message: string };

export function parseSwipeRequest(body: unknown): SwipeParseResult {
  const result = swipeRequestSchema.safeParse(body);
  if (result.success) {
    return { ok: true, data: result.data };
  }

  const message = result.error.issues
    .map((issue) => {
      const path = issue.path.map(String).join(".");
      return path ? `${path}: ${issue.message}` : issue.message;
    })
    .join("; ");

  return { ok: false, message };
}