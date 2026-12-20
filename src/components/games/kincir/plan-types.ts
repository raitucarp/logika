import { type Mill, type ScreenBox, type Shape } from "./layout";

/**
 * The arrangement of one level for one canvas shape: the text scale, the
 * spacing of bins and baskets (labels in two tiers when a row is crowded),
 * the order board beside the mill (wide) or in front of it (tall), and the
 * box the camera frames. Of all tried arrangements the planner keeps one
 * whose smallest letters reach the shape's target size on its reference
 * canvas, with the biggest pieces; failing that, the one with the largest letters.
 * Text widths come from `measure` (a label's world width at a text size).
 */
export type Measure = (text: string, size: number) => number;

export interface PanelShape {
  readonly width: number;
  readonly height: number;
  readonly lines: number;
  readonly isInRow: boolean;
}

export interface Plan {
  readonly shape: Shape;
  readonly mill: Mill;
  /** Bakul tags sit on the bakul (tall canvases) instead of below it. */
  readonly isOnBasket: boolean;
  readonly ui: number;
  readonly isStagger: boolean;
  readonly sackSpacing: number;
  readonly basketSpacing: number;
  readonly houseSpacing: number;
  /** Height of one label tier on screen. */
  readonly step: number;
  readonly panel: PanelShape;
  readonly panelAt: { readonly x: number; readonly y: number; readonly z: number };
  /** Half width of the mill rows (bins, baskets, sealed mills). */
  readonly half: number;
  readonly deck: { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number };
  readonly box: ScreenBox;
  readonly letterPixels: number;
}
