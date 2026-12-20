import { type ScreenBox, type Shape } from "./layout";

/**
 * The arrangement of one level for one canvas shape: the text scale, the
 * channel spacing, and the watch desk beside the channels (wide) or in
 * front of them (tall): the book grid (signal names in one or two tiers),
 * the message and close button or the lamp's buttons in one or two rows,
 * and the box the camera frames. Of all tried arrangements the planner
 * keeps one whose letters reach the shape's target size on its reference
 * canvas with the biggest pieces; failing that, the one with the largest letters.
 */
export type Measure = (text: string, size: number) => number;

export interface Grid {
  readonly headWidth: number;
  readonly columnWidth: number;
  readonly width: number;
  readonly isStagger: boolean;
}

export interface Desk {
  readonly width: number;
  height: number;
  readonly lines: number;
  readonly notes: number;
  readonly grid: Grid | null;
  readonly replies: number;
  readonly buttonRows: number;
}

export interface Plan {
  readonly shape: Shape;
  readonly ui: number;
  readonly approach: number;
  readonly laneSpacing: number;
  readonly half: number;
  readonly desk: Desk;
  readonly deskAt: { readonly x: number; readonly y: number; readonly z: number };
  readonly box: ScreenBox;
  readonly letterPixels: number;
}
