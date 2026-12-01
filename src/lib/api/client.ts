export type HttpMethod = "GET" | "POST" | "DELETE";

export interface ApiFetchOptions {
  method?: HttpMethod;
  body?: unknown;
  signal?: AbortSignal;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readErrorEnvelope(
  body: unknown,
): { code: string; message: string } | null {
  if (!isRecord(body) || !isRecord(body.error)) return null;
  const { code, message } = body.error;
  if (typeof code === "string" && typeof message === "string") {
    return { code, message };
  }
  return null;
}

export async function apiFetch<T>(
  path: string,
  guard: (value: unknown) => value is T,
  options: ApiFetchOptions = {},
): Promise<T> {
  const { method = "GET", body, signal } = options;

  let response: Response;
  try {
    response = await fetch(path, {
      method,
      cache: "no-store",
      signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new ApiError(
      0,
      "NETWORK_ERROR",
      "Can't reach the server. Check your connection and try again.",
    );
  }

  const payload: unknown = await response.json().catch(() => null);

  if (signal?.aborted) {
    throw new DOMException("The request was aborted.", "AbortError");
  }

  if (!response.ok) {
    const envelope = readErrorEnvelope(payload);
    throw new ApiError(
      response.status,
      envelope?.code ?? "HTTP_ERROR",
      envelope?.message ?? `Request failed with status ${response.status}.`,
    );
  }

  if (!guard(payload)) {
    throw new ApiError(
      response.status,
      "INVALID_RESPONSE",
      "The server sent an unexpected response.",
    );
  }

  return payload;
}