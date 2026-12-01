"use client";

import { useId, useState } from "react";
import {
  BadgeCheck,
  Briefcase,
  ChevronUp,
  GraduationCap,
  Info,
  MapPin,
  Navigation,
  Search,
  UserRound,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { UserProfile } from "@/types/profile";

export interface ProfileCardProps {
  profile: UserProfile;
  isTopCard?: boolean;
  className?: string;
}

const FALLBACK_MESH = [
  "radial-gradient(120% 80% at 15% 10%, #fecdd3 0%, transparent 55%)",
  "radial-gradient(100% 70% at 90% 30%, #cbd5e1 0%, transparent 60%)",
  "radial-gradient(120% 90% at 50% 100%, #fda4af 0%, transparent 60%)",
].join(", ");

const PILL_CLASSES =
  "rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-md";

const GLASS_BADGE_CLASSES =
  "inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/30 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-md";

function hasText(value: string | null | undefined): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0);
  const first = parts[0]?.charAt(0) ?? "";
  const last = parts.length > 1 ? (parts.at(-1)?.charAt(0) ?? "") : "";
  return `${first}${last}`.toUpperCase() || "?";
}

function formatDistance(km: number): string {
  return km < 1 ? "Less than 1 km away" : `${Math.round(km)} km away`;
}

/* ---------- Image layer ---------- */

function ProfileImageFallback({ name }: { name: string }) {
  return (
    <div
      role="img"
      aria-label={`Photo of ${name} unavailable`}
      className="absolute inset-0 flex justify-center overflow-hidden bg-neutral-100 pt-[22%]"
      style={{ backgroundImage: FALLBACK_MESH }}
    >
      <UserRound
        aria-hidden
        strokeWidth={1}
        className="absolute -bottom-6 size-72 text-white/40"
      />
      <span
        aria-hidden
        className="relative flex size-24 items-center justify-center rounded-full border border-white/70 bg-white/60 text-3xl font-semibold tracking-tight text-rose-500 shadow-[0_8px_24px_rgba(244,63,94,0.18)] backdrop-blur-md"
      >
        {getInitials(name)}
      </span>
    </div>
  );
}

interface ProfileImageProps {
  src: string;
  name: string;
  age: number;
  eager: boolean;
}

function ProfileImage({ src, name, age, eager }: ProfileImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!hasText(src) || failedSrc === src) {
    return <ProfileImageFallback name={name} />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`${name}, ${age}`}
      draggable={false}
      decoding="async"
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      onError={() => setFailedSrc(src)}
      className="pointer-events-none absolute inset-0 size-full select-none object-cover transition-transform duration-500 ease-out will-change-transform group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
    />
  );
}

/* ---------- Text layer helpers ---------- */

interface InterestTagListProps {
  interests: readonly string[];
  maxVisible?: number;
}

function InterestTagList({ interests, maxVisible = 4 }: InterestTagListProps) {
  if (interests.length === 0) return null;

  const visible = interests.slice(0, maxVisible);
  const hiddenCount = interests.length - visible.length;

  return (
    <ul aria-label="Interests" className="flex flex-wrap gap-1.5">
      {visible.map((interest) => (
        <li key={interest} className={PILL_CLASSES}>
          {interest}
        </li>
      ))}
      {hiddenCount > 0 ? (
        <li
          className={PILL_CLASSES}
          aria-label={`${hiddenCount} more interests`}
        >
          +{hiddenCount}
        </li>
      ) : null}
    </ul>
  );
}

interface DetailsDrawerProps {
  id: string;
  open: boolean;
  occupation: string | null | undefined;
  lookingFor: string | null | undefined;
}

function DetailsDrawer({ id, open, occupation, lookingFor }: DetailsDrawerProps) {
  return (
    <div
      id={id}
      inert={!open}
      className={cn(
        "grid transition-[grid-template-rows,opacity,margin] duration-300 ease-out motion-reduce:transition-none",
        open ? "mt-0 grid-rows-[1fr] opacity-100" : "-mt-3 grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="overflow-hidden">
        <dl className="flex flex-col gap-2.5 rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-md">
          {hasText(occupation) ? (
            <div className="flex items-start gap-2.5">
              <Briefcase
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-white/70"
              />
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-wide text-white/60">
                  Occupation
                </dt>
                <dd className="text-sm text-white">{occupation}</dd>
              </div>
            </div>
          ) : null}
          {hasText(lookingFor) ? (
            <div className="flex items-start gap-2.5">
              <Search
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-white/70"
              />
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-wide text-white/60">
                  Looking for
                </dt>
                <dd className="text-sm text-white">{lookingFor}</dd>
              </div>
            </div>
          ) : null}
        </dl>
      </div>
    </div>
  );
}

/* ---------- Card ---------- */

export function ProfileCard({
  profile,
  isTopCard = false,
  className,
}: ProfileCardProps) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const detailsId = useId();

  const {
    name,
    age,
    photoUrl,
    bio,
    city,
    college,
    interests,
    pronouns,
    occupation,
    lookingFor,
    distanceKm,
    isVerified,
  } = profile;

  const hasDetails = hasText(occupation) || hasText(lookingFor);
  const hasDistance =
    typeof distanceKm === "number" &&
    Number.isFinite(distanceKm) &&
    distanceKm >= 0;
  const hasPronouns = hasText(pronouns);
  const hasQuickFacts = hasDistance || hasPronouns;
  const hasTopOverlay = hasQuickFacts || hasDetails;

  return (
    <article
      aria-label={`${name}, ${age}`}
      className={cn(
        "group relative isolate h-[min(72dvh,640px)] w-full max-w-[400px] transform-gpu overflow-hidden rounded-3xl bg-neutral-200 ring-1 ring-black/5",
        "shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-8px_rgba(0,0,0,0.22),0_32px_64px_-24px_rgba(0,0,0,0.18)]",
        className,
      )}
    >
      <ProfileImage src={photoUrl} name={name} age={age} eager={isTopCard} />

<div
  aria-hidden
  className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/10"
/>

      {hasTopOverlay ? (
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-black/35 to-transparent"
          />
          <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-3">
            {hasQuickFacts ? (
              <ul aria-label="Quick facts" className="flex flex-wrap gap-1.5">
                {hasPronouns ? (
                  <li className={GLASS_BADGE_CLASSES}>{pronouns}</li>
                ) : null}
                {hasDistance ? (
                  <li className={GLASS_BADGE_CLASSES}>
                    <Navigation aria-hidden className="size-3" />
                    {formatDistance(distanceKm)}
                  </li>
                ) : null}
              </ul>
            ) : null}

            {hasDetails ? (
              <button
                type="button"
                onClick={() => setDetailsOpen((open) => !open)}
                aria-expanded={detailsOpen}
                aria-controls={detailsId}
                aria-label={
                  detailsOpen ? "Hide profile details" : "Show profile details"
                }
                className="ml-auto flex size-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white outline-none backdrop-blur-md transition-colors hover:bg-black/45 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/40"
              >
                {detailsOpen ? (
                  <ChevronUp aria-hidden className="size-5" />
                ) : (
                  <Info aria-hidden className="size-5" />
                )}
              </button>
            ) : null}
          </div>
        </>
      ) : null}

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-linear-to-t from-black/90 via-black/45 to-transparent"
      />

      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-5 text-white">
        <h2 className="flex flex-wrap items-center gap-x-2 text-2xl tracking-tight [text-shadow:0_1px_12px_rgb(0_0_0/0.35)] sm:text-3xl">
          <span className="font-bold">{name}</span>
          <span className="font-light text-white/90">{age}</span>
          {isVerified ? (
            <>
              <BadgeCheck
                aria-hidden
                className="size-5 shrink-0 fill-sky-500 text-white sm:size-6"
              />
              <span className="sr-only">Verified profile</span>
            </>
          ) : null}
        </h2>

        {hasText(city) || hasText(college) ? (
          <div className="flex flex-col gap-1 text-sm text-white/90">
            {hasText(city) ? (
              <p className="flex items-center gap-1.5">
                <MapPin aria-hidden className="size-4 shrink-0 text-white/70" />
                <span className="truncate">{city}</span>
              </p>
            ) : null}
            {hasText(college) ? (
              <p className="flex items-center gap-1.5">
                <GraduationCap
                  aria-hidden
                  className="size-4 shrink-0 text-white/70"
                />
                <span className="truncate">{college}</span>
              </p>
            ) : null}
          </div>
        ) : null}

        {hasDetails ? (
          <DetailsDrawer
            id={detailsId}
            open={detailsOpen}
            occupation={occupation}
            lookingFor={lookingFor}
          />
        ) : null}

        {hasText(bio) ? (
          <p className="line-clamp-2 text-sm leading-relaxed text-white/85">
            {bio}
          </p>
        ) : null}

        <InterestTagList interests={interests} />
      </div>
    </article>
  );
}