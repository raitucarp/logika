import { filter, flatMap, map, max, maxBy, range } from "lodash-es";
import { pixelsPerUnit } from "./frame";
import {
  DIKE,
  edgesOf,
  fieldFrame,
  GHOST,
  NUMBER_MAX,
  REFERENCE,
  screenOf,
  TEXT,
  TEXT_MIN,
  zFor,
  type FieldFrame,
  type Shape,
} from "./layout";
import { boardShape } from "./plan-board";
import { flagSigns, type Measure } from "./signs";
import { rowLabel } from "./text";
import type { Labels, Specification } from "./types";
import type { FlagSign } from "./signs";
import type { Plan, Spot } from "./plan-types";

/** The screen box a standing figure (scaled 0.62) covers. */
const figureBox = (spot: Spot) => {
  const screen = screenOf(0, 0, spot.z).screenY;
  return { screenX0: spot.x - 0.26, screenX1: spot.x + 0.26, screenY0: screen - 0.16, screenY1: screen + 0.7 };
};

/** Label heights (centre) over the field: tally numbers on the pans, axis labels on the dikes. */
export const NUMBER_Y = 0.15;
export const AXIS_Y = 0.06;
/** Where the axis labels stand: row labels on the left dike walk, column labels just past the top one. */
export const axisLeft = (fieldFrame: FieldFrame, leftWidth: number) =>
  edgesOf(fieldFrame).left - 0.06 - Math.max(leftWidth, DIKE) / 2;
export const axisTop = (fieldFrame: FieldFrame) => edgesOf(fieldFrame).top - DIKE - 0.1;

const readSignLeft = ({ x, width }: FlagSign) => x - width / 2;
const readSignRight = ({ x, width }: FlagSign) => x + width / 2;

export function arrangePlan(
  specification: Specification,
  labels: Labels,
  measure: Measure,
  shape: Shape,
  ui: number,
  perRow: number
): Plan {
  const { rows, columns, closed } = specification;
  const frame = fieldFrame(rows, columns);
  const edges = edgesOf(frame);
  const isOpen = !closed;
  const numberSize = Math.min(TEXT.number * ui, NUMBER_MAX);
  const axisSize = Math.min(TEXT.axis * ui, NUMBER_MAX + 0.05);
  const measureRowLabel = (row: number) => measure(rowLabel(specification, row), axisSize);
  const leftWidth = max(map(range(rows), measureRowLabel)) ?? 0.3;
  const signs = flagSigns(specification, labels, frame, measure, axisSize);
  const isTall = shape !== "wide";

  const screenX0 = Math.min(axisLeft(frame, leftWidth) - leftWidth / 2, ...map(signs, readSignLeft));
  const screenX1 = Math.max(edges.right + (isOpen ? GHOST + 0.14 : 0.36), ...map(signs, readSignRight));
  const readSignTop = ({ y, z }: FlagSign) => screenOf(0, y, z).screenY + axisSize / 2;
  const top = Math.max(
    screenOf(0, AXIS_Y, axisTop(frame)).screenY + axisSize / 2,
    screenOf(0, NUMBER_Y, frame.z(0)).screenY + numberSize / 2,
    ...map(signs, readSignTop)
  );
  const readSignBottom = ({ y, z }: FlagSign) => screenOf(0, y, z).screenY - axisSize / 2;
  const bottom = Math.min(
    screenOf(0, 0, edges.bottom + (isOpen ? GHOST + 0.12 : 0.36)).screenY,
    ...map(signs, readSignBottom)
  );

  const board = boardShape(specification, labels, measure, perRow);
  const reach = (board.height + 0.36) * ui;
  const midX = (screenX0 + screenX1) / 2;
  const boardAt = isTall
    ? { x: midX, y: 0, z: zFor(reach, bottom - 0.2) }
    : { x: screenX1 + 0.5 + (board.width * ui) / 2, y: 0, z: zFor(reach / 2, (top + bottom) / 2) };
  const boardTop = screenOf(0, reach, boardAt.z).screenY;
  const boardBottom = screenOf(0, 0, boardAt.z).screenY;
  const half = (board.width * ui) / 2;
  const people = isTall
    ? {
        nurul: { x: boardAt.x + half + 0.32, z: boardAt.z + 0.25 },
        hasan: { x: boardAt.x + half + 0.32, z: boardAt.z - 0.5 },
      }
    : {
        nurul: { x: boardAt.x + half + 0.32, z: boardAt.z + 0.2 },
        hasan: { x: boardAt.x + half + 0.62, z: boardAt.z + 0.75 },
      };
  const figures = map([people.nurul, people.hasan], figureBox);
  const box = {
    screenX0: Math.min(screenX0, boardAt.x - half, ...map(figures, "screenX0")),
    screenX1: Math.max(screenX1, boardAt.x + half, ...map(figures, "screenX1")),
    screenY0: Math.min(bottom, boardBottom, ...map(figures, "screenY0")),
    screenY1: Math.max(top, boardTop, ...map(figures, "screenY1")),
  };
  const ground = {
    x0: box.screenX0 - 0.8,
    x1: box.screenX1 + 0.8,
    z0: edges.top - DIKE - 1.4,
    z1: Math.max(edges.bottom + 1.6, boardAt.z + 0.8),
  };
  const ref = REFERENCE[shape];
  const smallest = Math.min(numberSize, axisSize, TEXT_MIN * ui);
  const pixels = (2 / 3) * smallest * pixelsPerUnit(box, ref.width, ref.height);
  return {
    shape,
    ui,
    frame,
    isOpen,
    numberSize,
    axisSize,
    leftWidth,
    board,
    boardAt,
    people,
    box,
    ground,
    letterPixels: pixels,
  };
}

const SCALES = [0.9, 1, 1.1, 1.2, 1.35, 1.5, 1.65, 1.8, 2, 2.2];
const known = new WeakMap<Specification, Partial<Record<Shape, Plan>>>();

const scorePlan = ({ ui, letterPixels }: Plan) => -ui + letterPixels * 0.001;

/** The level's arrangement for a canvas shape (planned once per level and shape). */
export function bestPlan(specification: Specification, labels: Labels, shape: Shape, measure: Measure): Plan {
  const mine = known.get(specification) ?? {};
  const cached = mine[shape];
  if (cached) return cached;
  const listPlansAtScale = (scale: number) => {
    const createPlanPerRow = (per: number) => arrangePlan(specification, labels, measure, shape, scale, per);
    return map([1, 2, 3, 9], createPlanPerRow);
  };
  const tried = flatMap(SCALES, listPlansAtScale);
  const target = REFERENCE[shape].letterPixels;
  const isLetterPixelsAboveTarget = ({ letterPixels }: Plan) => letterPixels >= target;
  const plenty = filter(tried, isLetterPixelsAboveTarget);
  // Enough letters: keep the biggest pieces (the least text scale), then the larger letters.
  const plan = plenty.length ? (maxBy(plenty, scorePlan) ?? plenty[0]) : (maxBy(tried, "letterPixels") ?? tried[0]);
  known.set(specification, { ...mine, [shape]: plan });
  return plan;
}
