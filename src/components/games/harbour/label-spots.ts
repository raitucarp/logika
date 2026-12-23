import { map, range } from "lodash-es";

/** One place a label may stand, relative to the point it marks. */
export interface Spot {
  readonly lift: number;
  readonly isBelow: boolean;
  /** -1 beside the point on its left, 1 on its right, 0 straight above or below it. */
  readonly side: number;
}

const LIFT_STEP = 3;
const NEAR_LIFT = 60;
const MOST_LIFT = 240;
export const spotAbove = (lift: number): Spot => ({ lift, isBelow: false, side: 0 });
const spotBelow = (lift: number): Spot => ({ lift, isBelow: true, side: 0 });
const spotRight = (lift: number): Spot => ({ lift, isBelow: false, side: 1 });
const spotLeft = (lift: number): Spot => ({ lift, isBelow: false, side: -1 });
const NEAR_LIFTS = range(0, NEAR_LIFT, LIFT_STEP);
/**
 * Close above first, then beside the point, then higher up; below only as a last resort, since what a label names
 * stands under its point and a label below would cover it.
 */
export const SPOTS: readonly Spot[] = [
  ...map(NEAR_LIFTS, spotAbove),
  ...map(NEAR_LIFTS, spotRight),
  ...map(NEAR_LIFTS, spotLeft),
  ...map(range(NEAR_LIFT, MOST_LIFT, LIFT_STEP), spotAbove),
  ...map(NEAR_LIFTS, spotBelow),
];
export const LAST_SPOT = spotAbove(MOST_LIFT);
