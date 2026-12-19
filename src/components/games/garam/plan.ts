import { filter, flatMap, map, max, maxBy, range } from "lodash-es";
import { pxPerUnit } from "./frame";
import { DIKE, edgesOf, fieldFrame, GHOST, NUM_MAX, REFERENCE, screenOf, TEXT, TEXT_MIN, zFor, type FieldFrame, type ScreenBox, type Shape } from "./layout";
import { boardShape, type BoardShape } from "./plan-board";
import { flagSigns, type Measure } from "./signs";
import { rowLabel } from "./text";
import type { Labels, Spec } from "./types";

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

/** The screen box a standing figure (scaled 0.62) covers. */
const figureBox = (spot: Spot) => {
  const sy = screenOf(0, 0, spot.z).sy;
  return { sx0: spot.x - 0.26, sx1: spot.x + 0.26, sy0: sy - 0.16, sy1: sy + 0.7 };
};

export interface Plan {
  readonly shape: Shape;
  readonly ui: number;
  readonly frame: FieldFrame;
  readonly isOpen: boolean;
  readonly numSize: number;
  readonly axisSize: number;
  /** Width of the row-label column on the left dike. */
  readonly leftW: number;
  readonly board: BoardShape;
  readonly boardAt: { readonly x: number; readonly y: number; readonly z: number };
  /** Where Nurul and Mas Hasan stand: beside the board, clear of the pans and their labels. */
  readonly people: { readonly nurul: Spot; readonly hasan: Spot };
  readonly box: ScreenBox;
  readonly ground: { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number };
  readonly px: number;
}

/** Label heights (centre) over the field: tally numbers on the pans, axis labels on the dikes. */
export const NUM_Y = 0.15;
export const AXIS_Y = 0.06;
/** Where the axis labels stand: row labels on the left dike walk, column labels just past the top one. */
export const axisLeft = (fieldFrame: FieldFrame, leftW: number) => edgesOf(fieldFrame).left - 0.06 - Math.max(leftW, DIKE) / 2;
export const axisTop = (fieldFrame: FieldFrame) => edgesOf(fieldFrame).top - DIKE - 0.1;

export function arrangePlan(spec: Spec, labels: Labels, measure: Measure, shape: Shape, ui: number, perRow: number): Plan {
  const { rows, cols, closed } = spec;
  const frame = fieldFrame(rows, cols);
  const edges = edgesOf(frame);
  const isOpen = !closed;
  const numSize = Math.min(TEXT.num * ui, NUM_MAX);
  const axisSize = Math.min(TEXT.axis * ui, NUM_MAX + 0.05);
  const leftW = max(map(range(rows), (n) => measure(rowLabel(spec, n), axisSize))) ?? 0.3;
  const signs = flagSigns(spec, labels, frame, measure, axisSize);
  const isTall = shape !== "wide";

  const sx0 = Math.min(axisLeft(frame, leftW) - leftW / 2, ...map(signs, ({ x, w }) => x - w / 2));
  const sx1 = Math.max(edges.right + (isOpen ? GHOST + 0.14 : 0.36), ...map(signs, ({ x, w }) => x + w / 2));
  const top = Math.max(
    screenOf(0, AXIS_Y, axisTop(frame)).sy + axisSize / 2,
    screenOf(0, NUM_Y, frame.z(0)).sy + numSize / 2,
    ...map(signs, ({ y, z }) => screenOf(0, y, z).sy + axisSize / 2)
  );
  const bottom = Math.min(
    screenOf(0, 0, edges.bottom + (isOpen ? GHOST + 0.12 : 0.36)).sy,
    ...map(signs, ({ y, z }) => screenOf(0, y, z).sy - axisSize / 2)
  );

  const board = boardShape(spec, labels, measure, perRow);
  const reach = (board.h + 0.36) * ui;
  const midX = (sx0 + sx1) / 2;
  const boardAt = isTall
    ? { x: midX, y: 0, z: zFor(reach, bottom - 0.2) }
    : { x: sx1 + 0.5 + (board.w * ui) / 2, y: 0, z: zFor(reach / 2, (top + bottom) / 2) };
  const bTop = screenOf(0, reach, boardAt.z).sy;
  const bBottom = screenOf(0, 0, boardAt.z).sy;
  const half = (board.w * ui) / 2;
  const people = isTall
    ? { nurul: { x: boardAt.x + half + 0.32, z: boardAt.z + 0.25 }, hasan: { x: boardAt.x + half + 0.32, z: boardAt.z - 0.5 } }
    : { nurul: { x: boardAt.x + half + 0.32, z: boardAt.z + 0.2 }, hasan: { x: boardAt.x + half + 0.62, z: boardAt.z + 0.75 } };
  const figures = map([people.nurul, people.hasan], figureBox);
  const box = {
    sx0: Math.min(sx0, boardAt.x - half, ...map(figures, "sx0")),
    sx1: Math.max(sx1, boardAt.x + half, ...map(figures, "sx1")),
    sy0: Math.min(bottom, bBottom, ...map(figures, "sy0")),
    sy1: Math.max(top, bTop, ...map(figures, "sy1")),
  };
  const ground = { x0: box.sx0 - 0.8, x1: box.sx1 + 0.8, z0: edges.top - DIKE - 1.4, z1: Math.max(edges.bottom + 1.6, boardAt.z + 0.8) };
  const ref = REFERENCE[shape];
  const smallest = Math.min(numSize, axisSize, TEXT_MIN * ui);
  const px = (2 / 3) * smallest * pxPerUnit(box, ref.w, ref.h);
  return { shape, ui, frame, isOpen, numSize, axisSize, leftW, board, boardAt, people, box, ground, px };
}

const SCALES = [0.9, 1, 1.1, 1.2, 1.35, 1.5, 1.65, 1.8, 2, 2.2];
const known = new WeakMap<Spec, Partial<Record<Shape, Plan>>>();

/** The level's arrangement for a canvas shape (planned once per level and shape). */
export function bestPlan(spec: Spec, labels: Labels, shape: Shape, measure: Measure): Plan {
  const mine = known.get(spec) ?? {};
  const cached = mine[shape];
  if (cached) return cached;
  const tried = flatMap(SCALES, (u) => map([1, 2, 3, 9], (per) => arrangePlan(spec, labels, measure, shape, u, per)));
  const target = REFERENCE[shape].px;
  const plenty = filter(tried, ({ px }) => px >= target);
  // Enough letters: keep the biggest pieces (the least text scale), then the larger letters.
  const plan = plenty.length ? (maxBy(plenty, ({ ui, px }) => -ui + px * 0.001) ?? plenty[0]) : (maxBy(tried, "px") ?? tried[0]);
  known.set(spec, { ...mine, [shape]: plan });
  return plan;
}

