import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface LoadingBaseProps {
  className?: string;
  /** Announced to screen readers. */
  label?: string;
}

export interface LoadingProfileCardProps extends LoadingBaseProps {
  variant: "profile-card";
}

export interface LoadingMatchesGridProps extends LoadingBaseProps {
  variant: "matches-grid";
  count?: number;
}

export interface LoadingPageProps extends LoadingBaseProps {
  variant: "page";
}

export type LoadingProps =
  | LoadingProfileCardProps
  | LoadingMatchesGridProps
  | LoadingPageProps;

type LoadingVariant = LoadingProps["variant"];

const DEFAULT_LABELS: Record<LoadingVariant, string> = {
  "profile-card": "Loading profiles",
  "matches-grid": "Loading matches",
  page: "Loading...",
};

const DEFAULT_GRID_COUNT = 8;
const MAX_GRID_COUNT = 24;
const MAX_STAGGER_STEPS = 7;
const STAGGER_STEP_MS = 90;

interface ShimmerProps {
  className?: string;
  delayMs?: number;
  onPhoto?: boolean;
}

function Shimmer({ className, delayMs = 0, onPhoto = false }: ShimmerProps) {
  return (
    <div
      aria-hidden
      style={{ animationDelay: `${delayMs}ms` }}
      className={cn(
        "animate-pulse motion-reduce:animate-none",
        onPhoto ? "bg-white/55" : "bg-neutral-200/70",
        className,
      )}
    />
  );
}

function StatusRegion({
  label,
  className,
  children,
}: {
  label: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={className}
    >
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/* ---------- profile-card ---------- */

function ProfileCardLoading({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <StatusRegion
      label={label}
      className={cn(
        "relative h-[min(calc(100dvh-20rem),640px)] min-h-[22rem] w-full max-w-[400px] overflow-hidden rounded-3xl bg-neutral-200 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-8px_rgba(0,0,0,0.22)] ring-1 ring-black/5",
        className,
      )}
    >
      <Shimmer className="absolute inset-0 bg-neutral-300/60" />

      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-5">
        <Shimmer onPhoto delayMs={140} className="h-8 w-3/5 rounded-full" />
        <Shimmer onPhoto delayMs={280} className="h-4 w-2/5 rounded-full" />
        <div className="flex flex-col gap-2">
          <Shimmer onPhoto delayMs={420} className="h-3.5 w-full rounded-full" />
          <Shimmer onPhoto delayMs={560} className="h-3.5 w-4/5 rounded-full" />
        </div>
        <div className="flex gap-1.5">
          <Shimmer onPhoto delayMs={700} className="h-7 w-20 rounded-full" />
          <Shimmer onPhoto delayMs={840} className="h-7 w-24 rounded-full" />
          <Shimmer onPhoto delayMs={980} className="h-7 w-16 rounded-full" />
        </div>
      </div>
    </StatusRegion>
  );
}

/* ---------- matches-grid ---------- */

function MatchCardPlaceholder({ index }: { index: number }) {
  const delay = Math.min(index, MAX_STAGGER_STEPS) * STAGGER_STEP_MS;

  return (
    <div
      aria-hidden
      className="flex h-full flex-col overflow-hidden rounded-3xl border border-neutral-200/80 bg-white"
    >
      <Shimmer delayMs={delay} className="aspect-[4/5] shrink-0" />
      <div className="flex min-h-[12.5rem] flex-1 flex-col gap-3 p-4">
        <Shimmer delayMs={delay} className="h-4 w-2/3 rounded-full" />
        <div className="flex flex-col gap-2">
          <Shimmer delayMs={delay} className="h-3.5 w-full rounded-full" />
          <Shimmer delayMs={delay} className="h-3.5 w-4/5 rounded-full" />
        </div>
        <div className="flex gap-1.5">
          <Shimmer delayMs={delay} className="h-6 w-16 rounded-full" />
          <Shimmer delayMs={delay} className="h-6 w-20 rounded-full" />
          <Shimmer delayMs={delay} className="h-6 w-14 rounded-full" />
        </div>
        <Shimmer delayMs={delay} className="mt-auto h-3 w-1/3 rounded-full" />
      </div>
    </div>
  );
}

function MatchesGridLoading({
  label,
  count = DEFAULT_GRID_COUNT,
  className,
}: {
  label: string;
  count?: number;
  className?: string;
}) {
  const total = Math.min(Math.max(Math.floor(count), 1), MAX_GRID_COUNT);

  return (
    <StatusRegion
      label={label}
      className={cn(
        "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
        className,
      )}
    >
      {Array.from({ length: total }, (_, index) => (
        <MatchCardPlaceholder key={index} index={index} />
      ))}
    </StatusRegion>
  );
}

/* ---------- page ---------- */

function PageLoading({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        "flex min-h-[50dvh] flex-col items-center justify-center gap-5 px-6 py-16 text-center",
        className,
      )}
    >
      <span aria-hidden className="relative flex size-14 items-center justify-center">
        <span className="absolute inset-0 animate-pulse rounded-full bg-rose-100/70 motion-reduce:animate-none" />
        <span className="size-9 animate-spin rounded-full border-[3px] border-rose-200 border-t-rose-500 motion-reduce:animate-none" />
      </span>
      <p className="text-sm font-medium text-neutral-500">{label}</p>
    </div>
  );
}

/* ---------- public component ---------- */

export function Loading(props: LoadingProps) {
  const label = props.label ?? DEFAULT_LABELS[props.variant];

  switch (props.variant) {
    case "profile-card":
      return <ProfileCardLoading label={label} className={props.className} />;
    case "matches-grid":
      return (
        <MatchesGridLoading
          label={label}
          count={props.count}
          className={props.className}
        />
      );
    case "page":
      return <PageLoading label={label} className={props.className} />;
  }
}