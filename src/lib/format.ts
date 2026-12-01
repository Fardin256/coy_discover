const NEW_MATCH_WINDOW_MS = 24 * 60 * 60 * 1000;

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0);
  const first = parts[0]?.charAt(0) ?? "";
  const last = parts.length > 1 ? (parts.at(-1)?.charAt(0) ?? "") : "";
  return `${first}${last}`.toUpperCase() || "?";
}

export function isRecentMatch(iso: string, now: number = Date.now()): boolean {
  const timestamp = Date.parse(iso);
  if (Number.isNaN(timestamp)) return false;
  return now - timestamp < NEW_MATCH_WINDOW_MS;
}

export function formatMatchedAt(iso: string, now: number = Date.now()): string {
  const timestamp = Date.parse(iso);
  if (Number.isNaN(timestamp)) return "Matched";

  const diffSeconds = Math.round((timestamp - now) / 1000);
  const absSeconds = Math.abs(diffSeconds);
  const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  if (absSeconds < 60) return "Matched just now";
  if (absSeconds < 3600) {
    return `Matched ${relative.format(Math.round(diffSeconds / 60), "minute")}`;
  }
  if (absSeconds < 86400) {
    return `Matched ${relative.format(Math.round(diffSeconds / 3600), "hour")}`;
  }
  if (absSeconds < 604800) {
    return `Matched ${relative.format(Math.round(diffSeconds / 86400), "day")}`;
  }

  const date = new Date(timestamp).toLocaleDateString("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return `Matched on ${date}`;
}