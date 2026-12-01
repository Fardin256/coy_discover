export type SwipeAction = "LIKE" | "PASS";

export interface SwipeStackState {
  remaining: number;
  isAnimating: boolean;
}