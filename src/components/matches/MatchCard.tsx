"use client";

import { useState } from "react";
import { MapPin, Sparkles, UserMinus } from "lucide-react";
import { formatMatchedAt, getInitials, isRecentMatch } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { MatchItemDTO } from "@/types/api";

export interface MatchCardProps {
  match: MatchItemDTO;
  onSelect?: (match: MatchItemDTO) => void;
  onUnmatch?: (matchId: string) => void;
  isRemoving?: boolean;
  className?: string;
}

const FALLBACK_MESH = [
  "radial-gradient(120% 80% at 15% 10%, #fecdd3 0%, transparent 55%)",
  "radial-gradient(100% 70% at 90% 30%, #cbd5e1 0%, transparent 60%)",
  "radial-gradient(120% 90% at 50% 100%, #fda4af 0%, transparent 60%)",
].join(", ");

const MAX_VISIBLE_INTERESTS = 3;
const BODY_MIN_HEIGHT = "min-h-[12.5rem]";

function MatchPhoto({ src, name }: { src: string; name: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const trimmed = src.trim();

  if (trimmed.length === 0 || failedSrc === trimmed) {
    return (
      <div
        role="img"
        aria-label={`Photo of ${name} unavailable`}
        style={{ backgroundImage: FALLBACK_MESH }}
        className="absolute inset-0 flex items-center justify-center bg-neutral-100 text-5xl font-semibold text-rose-500/70"
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={trimmed}
      alt={`Photo of ${name}`}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setFailedSrc(trimmed)}
      className="absolute inset-0 size-full select-none object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
    />
  );
}

export function MatchCard({
  match,
  onSelect,
  onUnmatch,
  isRemoving = false,
  className,
}: MatchCardProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const { user, matchedAt, matchId } = match;

  const visibleInterests = user.interests.slice(0, MAX_VISIBLE_INTERESTS);
  const hiddenCount = user.interests.length - visibleInterests.length;
  const isNew = isRecentMatch(matchedAt);

  return (
    <article
      aria-busy={isRemoving}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_30px_-10px_rgba(0,0,0,0.12)] transition-shadow hover:shadow-[0_1px_2px_rgba(0,0,0,0.04),0_18px_40px_-12px_rgba(0,0,0,0.2)]",
        className,
      )}
    >
      <div className="relative aspect-[4/5] shrink-0 overflow-hidden bg-neutral-100">
        <MatchPhoto src={user.photoUrl} name={user.name} />

        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/80 via-black/35 to-transparent"
        />

        {onSelect ? (
          <button
            type="button"
            onClick={() => onSelect(match)}
            aria-label={`View ${user.name}`}
            className="absolute inset-0 z-[1] cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-rose-500"
          />
        ) : null}

        {isNew ? (
          <span className="pointer-events-none absolute left-3 top-3 z-[2] inline-flex items-center gap-1 rounded-full bg-rose-500 px-2.5 py-1 text-xs font-medium text-white shadow-[0_4px_12px_rgba(244,63,94,0.4)]">
            <Sparkles aria-hidden className="size-3" />
            New match
          </span>
        ) : null}

        <h2 className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] flex items-baseline gap-2 p-4 text-2xl tracking-tight text-white [text-shadow:0_1px_12px_rgb(0_0_0/0.35)]">
          <span className="font-bold">{user.name}</span>
          <span className="font-light text-white/90">{user.age}</span>
        </h2>

        {onUnmatch && !isConfirming ? (
          <button
            type="button"
            onClick={() => setIsConfirming(true)}
            aria-label={`Unmatch ${user.name}`}
            className="absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/35 px-3 py-1.5 text-xs font-medium text-white outline-none backdrop-blur-md transition-colors hover:bg-black/55 focus-visible:ring-2 focus-visible:ring-white"
          >
            <UserMinus aria-hidden className="size-3.5" />
            Unmatch
          </button>
        ) : null}

        {onUnmatch && isConfirming ? (
          <div
            role="group"
            aria-label={`Confirm unmatching ${user.name}`}
            onKeyDown={(event) => {
              if (event.key === "Escape") setIsConfirming(false);
            }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-neutral-950/70 p-6 text-center backdrop-blur-sm"
          >
            <div>
              <p className="text-lg font-semibold text-white">
                Unmatch {user.name}?
              </p>
              <p className="mt-1 text-sm text-white/70">
                They’ll be removed from your matches.
              </p>
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                autoFocus
                onClick={() => setIsConfirming(false)}
                disabled={isRemoving}
                className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-medium text-white outline-none transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => onUnmatch(matchId)}
                disabled={isRemoving}
                className="rounded-full bg-rose-500 px-4 py-2 text-sm font-medium text-white outline-none transition-colors hover:bg-rose-600 focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50"
              >
                {isRemoving ? "Removing…" : "Unmatch"}
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <div className={cn("flex flex-1 flex-col gap-3 p-4", BODY_MIN_HEIGHT)}>
        <p className="flex items-center gap-1.5 text-sm text-neutral-600">
          <MapPin aria-hidden className="size-4 shrink-0 text-neutral-400" />
          <span className="truncate">{user.affiliation}</span>
        </p>

        <p className="line-clamp-2 text-sm leading-relaxed text-neutral-500">
          {user.bio}
        </p>

        {visibleInterests.length > 0 ? (
          <ul aria-label="Interests" className="flex flex-wrap gap-1.5">
            {visibleInterests.map((interest) => (
              <li
                key={interest}
                className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-100"
              >
                {interest}
              </li>
            ))}
            {hiddenCount > 0 ? (
              <li
                aria-label={`${hiddenCount} more interests`}
                className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-500"
              >
                +{hiddenCount}
              </li>
            ) : null}
          </ul>
        ) : null}

        <p
          title={new Date(matchedAt).toLocaleString()}
          className="mt-auto pt-1 text-xs text-neutral-400"
        >
          {formatMatchedAt(matchedAt)}
        </p>
      </div>
    </article>
  );
}