import { type FieldFrame, type ScreenBox, type Shape } from "./layout";
import { type BoardShape } from "./plan-board";

/**
 * The arrangement of one level for one canvas shape: the text scale, the
 * field and its labels, the stakes beyond the edge, Nurul's tally board
 * beside the field (wide) or in front of it (tall), and the box the camera
 * frames. Of all tried arrangements the planner keeps one whose smallest
 * letters reach the shape's target size on its reference canvas, with the
 * biggest pieces; failing that, the one with the largest letters.
 */
export interface Spot {
  readonly x: number;
  readonly z: number;
}

export interface Plan {
  readonly shape: Shape;
  readonly ui: number;
  readonly frame: FieldFrame;
  readonly isOpen: boolean;
  readonly numberSize: number;
  readonly axisSize: number;
  /** Width of the row-label column on the left dike. */
  readonly leftWidth: number;
  readonly board: BoardShape;
  readonly boardAt: { readonly x: number; readonly y: number; readonly z: number };
  /** Where Nurul and Mas Hasan stand: beside the board, clear of the pans and their labels. */
  readonly people: { readonly nurul: Spot; readonly hasan: Spot };
  readonly box: ScreenBox;
  readonly ground: { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number };
  readonly letterPixels: number;
}
