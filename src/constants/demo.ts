import type { MatchParticipant } from "@/types/match";

export const DEMO_USER_ID = "user_demo_00" as const;
export const DEMO_USER_NAME = "Jordan Ellis";
export const DEMO_USER_PHOTO_URL = "https://i.pravatar.cc/800?img=11";

export const DEMO_USER_PARTICIPANT: MatchParticipant = {
  name: DEMO_USER_NAME,
  photoUrl: DEMO_USER_PHOTO_URL,
};