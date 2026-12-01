"use client";

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
  type RefObject,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
  type PanInfo,
  type Variants,
} from "motion/react";
import { ProfileCard } from "@/components/discover/ProfileCard";
import {
  DRAG_ELASTIC,
  EXIT_CLEARANCE,
  EXIT_DURATION_S,
  EXIT_EASE,
  EXITING_Z_INDEX,
  FLASH_DURATION_S,
  FLASH_OFFSET,
  MAX_ROTATION_DEG,
  MIN_EXIT_DISTANCE,
  ROTATION_DRAG_RANGE,
  SPRING_BACK,
  STAMP_FADE_START,
  SWIPE_DISTANCE_THRESHOLD,
  SWIPE_MIN_FLING_OFFSET,
  SWIPE_VELOCITY_THRESHOLD,
  UNDER_CARD_OPACITY,
  UNDER_CARD_SCALE,
  VISIBLE_STACK_SIZE,
} from "@/constants/swipe";
import { cn } from "@/lib/utils";
import type { UserProfile } from "@/types/profile";
import type { SwipeAction } from "@/types/swipe";

export type { SwipeAction };

export interface SwipeCardStackHandle {
  swipe: (action: SwipeAction) => void;
}

export interface SwipeCardStackProps {
  /** The deck. The first item is the top card. The parent owns this list. */
  profiles: readonly UserProfile[];
  onSwipe: (profileId: string, action: SwipeAction) => void;
  /** While true, drag and programmatic swipes are ignored. */
  isLocked?: boolean;
  /** Overrides the empty-state check (defaults to profiles.length === 0). */
  isEmpty?: boolean;
   emptyState?: ReactNode;
  className?: string;
  ref?: Ref<SwipeCardStackHandle>;
}

type ExitDirection = 1 | -1;

interface ExitCustom {
  direction: ExitDirection;
  distance: number;
}

interface SwipeableCardHandle {
  flash: (direction: ExitDirection) => Promise<void>;
  settle: () => void;
}

const DEFAULT_EXIT: ExitCustom = { direction: 1, distance: MIN_EXIT_DISTANCE };

const DRAG_CONSTRAINTS = { left: 0, right: 0 } as const;

const cardVariants: Variants = {
  exit: (custom: ExitCustom) => ({
    x: custom.direction * custom.distance,
    zIndex: EXITING_Z_INDEX,
    transition: {
      x: { duration: EXIT_DURATION_S, ease: EXIT_EASE },
      zIndex: { duration: 0 },
    },
  }),
};

/* ---------- Single draggable card ---------- */

interface SwipeableCardProps {
  profile: UserProfile;
  isTop: boolean;
  isLocked: boolean;
  progress: MotionValue<number>;
  activeIdRef: RefObject<string | null>;
  exitCustom: ExitCustom;
  onRelease: (profileId: string, action: SwipeAction) => boolean;
  ref?: Ref<SwipeableCardHandle>;
}

function SwipeableCard({
  profile,
  isTop,
  isLocked,
  progress,
  activeIdRef,
  exitCustom,
  onRelease,
  ref,
}: SwipeableCardProps) {
  const x = useMotionValue(0);

  const rotate = useTransform(
    x,
    [-ROTATION_DRAG_RANGE, 0, ROTATION_DRAG_RANGE],
    [-MAX_ROTATION_DEG, 0, MAX_ROTATION_DEG],
  );
  const likeOpacity = useTransform(
    x,
    [STAMP_FADE_START, SWIPE_DISTANCE_THRESHOLD],
    [0, 1],
  );
  const passOpacity = useTransform(
    x,
    [-SWIPE_DISTANCE_THRESHOLD, -STAMP_FADE_START],
    [1, 0],
  );
  const underScale = useTransform(progress, [0, 1], [UNDER_CARD_SCALE, 1]);
  const underOpacity = useTransform(progress, [0, 1], [UNDER_CARD_OPACITY, 1]);

  useMotionValueEvent(x, "change", (latest) => {
    if (activeIdRef.current !== profile.id) return;
    progress.set(Math.min(Math.abs(latest) / SWIPE_DISTANCE_THRESHOLD, 1));
  });

  useImperativeHandle(
    ref,
    () => ({
      flash: async (direction) => {
        await animate(x, direction * FLASH_OFFSET, {
          duration: FLASH_DURATION_S,
          ease: "easeOut",
        });
      },
      settle: () => {
        animate(x, 0, { type: "spring", stiffness: 350, damping: 28 });
      },
    }),
    [x],
  );

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    const { offset, velocity } = info;
    const byDistance = Math.abs(offset.x) > SWIPE_DISTANCE_THRESHOLD;
    const byVelocity =
      Math.abs(velocity.x) > SWIPE_VELOCITY_THRESHOLD &&
      Math.abs(offset.x) > SWIPE_MIN_FLING_OFFSET;

    if (!byDistance && !byVelocity) return;

    const signedDelta = byDistance ? offset.x : velocity.x;
    const accepted = onRelease(profile.id, signedDelta > 0 ? "LIKE" : "PASS");
    if (accepted) x.stop();
  };

  return (
    <motion.div
      variants={cardVariants}
      custom={exitCustom}
      initial={false}
      animate={{ x: 0 }}
      exit="exit"
      drag={isTop && !isLocked ? "x" : false}
      dragConstraints={DRAG_CONSTRAINTS}
      dragElastic={DRAG_ELASTIC}
      dragMomentum={false}
      dragTransition={SPRING_BACK}
      onDragEnd={handleDragEnd}
      style={{
        x,
        rotate,
        zIndex: isTop ? 20 : 10,
        scale: isTop ? 1 : underScale,
        opacity: isTop ? 1 : underOpacity,
      }}
      className={cn(
        "absolute inset-0 touch-pan-y select-none will-change-transform",
        isTop ? "cursor-grab active:cursor-grabbing" : "pointer-events-none",
      )}
    >
      <ProfileCard profile={profile} isTopCard={isTop} className="h-full!" />

      <motion.div
        aria-hidden
        style={{ opacity: likeOpacity }}
        className="pointer-events-none absolute left-6 top-14 -rotate-12 rounded-xl border-[3px] border-emerald-400 bg-black/15 px-3 py-1 text-3xl font-extrabold uppercase tracking-widest text-emerald-400"
      >
        Like
      </motion.div>

      <motion.div
        aria-hidden
        style={{ opacity: passOpacity }}
        className="pointer-events-none absolute right-6 top-14 rotate-12 rounded-xl border-[3px] border-rose-500 bg-black/15 px-3 py-1 text-3xl font-extrabold uppercase tracking-widest text-rose-500"
      >
        Pass
      </motion.div>
    </motion.div>
  );
}

/* ---------- Stack ---------- */

export function SwipeCardStack({
  profiles,
  onSwipe,
  isLocked = false,
  isEmpty,
  emptyState,
  className,
  ref,
}: SwipeCardStackProps) {
  const [exitCustom, setExitCustom] = useState<ExitCustom>(DEFAULT_EXIT);

  const progress = useMotionValue(0);
  const activeIdRef = useRef<string | null>(null);
  const topCardRef = useRef<SwipeableCardHandle>(null);
  const busyRef = useRef(false);

  const visible = profiles.slice(0, VISIBLE_STACK_SIZE);
  const topId = visible[0]?.id ?? null;
  const showEmpty = isEmpty ?? profiles.length === 0;

  useEffect(() => {
    activeIdRef.current = topId;
    progress.set(0);
    topCardRef.current?.settle();
  }, [topId, progress]);

  const commitSwipe = useCallback(
    (profileId: string, action: SwipeAction) => {
      setExitCustom({
        direction: action === "LIKE" ? 1 : -1,
        distance: Math.max(
          window.innerWidth / 2 + EXIT_CLEARANCE,
          MIN_EXIT_DISTANCE,
        ),
      });
      onSwipe(profileId, action);
    },
    [onSwipe],
  );

  const handleRelease = useCallback(
    (profileId: string, action: SwipeAction): boolean => {
      if (isLocked || busyRef.current) return false;
      commitSwipe(profileId, action);
      return true;
    },
    [commitSwipe, isLocked],
  );

  useImperativeHandle(
    ref,
    () => ({
      swipe: (action) => {
        const target = profiles[0];
        if (!target || isLocked || busyRef.current) return;

        busyRef.current = true;
        const direction: ExitDirection = action === "LIKE" ? 1 : -1;
        const flash = topCardRef.current?.flash(direction) ?? Promise.resolve();
        void flash.then(() => {
          busyRef.current = false;
          commitSwipe(target.id, action);
        });
      },
    }),
    [commitSwipe, isLocked, profiles],
  );

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Profile cards"
        className={cn(
          "relative h-[min(calc(100dvh-20rem),640px)] min-h-[22rem] w-full max-w-[400px]",
          className,
        )}
      >
          {showEmpty ? emptyState : null}

        <AnimatePresence custom={exitCustom}>
          {visible.map((profile, offset) => (
            <SwipeableCard
              key={profile.id}
              ref={offset === 0 ? topCardRef : undefined}
              profile={profile}
              isTop={offset === 0}
              isLocked={isLocked}
              progress={progress}
              activeIdRef={activeIdRef}
              exitCustom={exitCustom}
              onRelease={handleRelease}
            />
          ))}
        </AnimatePresence>
      </section>
    </MotionConfig>
  );
}