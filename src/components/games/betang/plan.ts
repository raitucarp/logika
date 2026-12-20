import { filter, flatMap, map, max, maxBy } from "lodash-es";
import { pixelsPerUnit } from "./frame";
import { DOORS, HOUSE, REFERENCE, RIBBON, TEXT, type ScreenBox, type Shape } from "./layout";
import type { Measure } from "./sprites";
import { wrapLines } from "./text";
import type { Labels, ProgramRound, Round, Specification } from "./types";
import { controlRows, GAP, ROW } from "./plan-rows";

/**
 * The arrangement of one level for one canvas shape: the text scale, the
 * door spacing of the betang, the roll-call ribbon, the board's rows
 * (enough for the busiest round of the level) and the box the camera
 * frames. Of all text scales tried the planner keeps the smallest whose
 * letters reach the shape's target size on its reference canvas, failing
 * that the one with the largest letters.
 */

/** Widest door number the betang shows (three characters, such as −50 or 400). */
const WIDEST_DOOR = "−88";

export interface Plan {
  readonly shape: Shape;
  readonly ui: number;
  /** Text size (sprite height). */
  readonly textSize: number;
  readonly doors: number;
  readonly deltaX: number;
  readonly houseWidth: number;
  readonly ribbon: number;
  readonly chipWidth: number;
  readonly board: {
    readonly width: number;
    readonly innerWidth: number;
    readonly height: number;
    readonly top: number;
    readonly z: number;
    readonly lines: number;
    readonly control: number;
  };
  readonly box: ScreenBox;
  readonly pixels: number;
}

/** Lines a round shows on the board (tall canvases show only the first line of a program round). */
export const roundLines = ({ kind, lines }: Round, shape: Shape) =>
  kind === "program" && shape !== "wide" ? lines.slice(0, 1) : lines;

/** Arrangement at text scale `ui`, the board `widen` times as wide as the shape's door row (the row then shows more doors). */
export function arrangePlan(
  specification: Specification,
  labels: Labels,
  measure: Measure,
  shape: Shape,
  ui: number,
  widen = 1
): Plan {
  const { rounds } = specification;
  const textSize = TEXT * ui;
  const deltaX = Math.max(1.0, measure(WIDEST_DOOR, textSize) + 0.22);
  const width = DOORS[shape] * deltaX * widen;
  const doors = Math.max(DOORS[shape], 2 * Math.floor((width / deltaX - 1) / 2) + 1);
  const houseWidth = doors * deltaX;
  const innerWidth = width - 2 * ROW.pad * textSize;
  const isProgram = (round: Round): round is ProgramRound => round.kind === "program";
  const programs = filter(rounds, isProgram);
  const createAsk = (programRound: ProgramRound) => {
    const writeAskLine = (x: number) => labels.askLine.replace("{x}", String(x));
    return map(programRound.ask ?? [], writeAskLine);
  };
  const asks = flatMap(programs, createAsk);
  const readRoundLength = (round: Round) => wrapLines(roundLines(round, shape), innerWidth, textSize, measure).length;
  const readAskLength = (ask: string) => wrapLines([ask], innerWidth, textSize, measure).length;
  const lines = max([...map(rounds, readRoundLength), ...map(asks, readAskLength)]) ?? 1;
  const countControlRows = (programRound: ProgramRound) => {
    const controls = controlRows(programRound, labels, textSize, innerWidth, measure);
    return controls.program.length + controls.pairingAlternative.length;
  };
  const control = max([1, ...map(programs, countControlRows)]) ?? 1;
  const listJudgeCalls = (round: Round) => (round.kind === "judge" ? round.calls : []);
  const judgeCalls = flatMap(rounds, listJudgeCalls);
  const measureChipText = (chipText: string) => measure(chipText, textSize);
  const chipWidth = (max(map([WIDEST_DOOR, ...judgeCalls], measureChipText)) ?? 0) + 0.06;
  const measureTailText = (tailText: string) => measure(tailText, textSize);
  const tailWidth = max(map([labels.ribbonMore, labels.ribbonEnd, labels.ribbonEmpty], measureTailText)) ?? 0;
  const ribbon = Math.max(4, Math.min(RIBBON[shape], Math.floor((innerWidth - tailWidth) / (chipWidth + GAP))));
  const height =
    textSize * (2 * ROW.pad + ROW.title + lines * ROW.line + ROW.turn + ROW.chip + 2 * ROW.gap + control * ROW.control);
  const top = 0.8165 * HOUSE.floor - 0.5774 * HOUSE.depth - 0.08;
  const z = (height - top) / 0.5774;
  const houseTop = 0.8165 * (HOUSE.floor + HOUSE.door + 0.1) + textSize;
  const half = Math.max(houseWidth, width) / 2;
  const box = { screenX0: -half, screenX1: half, screenY0: top - height, screenY1: houseTop };
  const ref = REFERENCE[shape];
  const pixels = (2 / 3) * textSize * pixelsPerUnit(box, ref.width, ref.height);
  return {
    shape,
    ui,
    textSize,
    doors,
    deltaX,
    houseWidth,
    ribbon,
    chipWidth,
    board: { width, innerWidth, height, top, z, lines, control },
    box,
    pixels,
  };
}

const SCALES = [0.9, 1, 1.1, 1.2, 1.35, 1.5, 1.65, 1.8, 2, 2.2, 2.4, 2.6];
const WIDEN = [1, 1.15, 1.3, 1.45];
const known = new WeakMap<Specification, Partial<Record<Shape, Plan>>>();

/** The level's arrangement for a canvas shape (planned once per level and shape). */
export function bestPlan(specification: Specification, labels: Labels, shape: Shape, measure: Measure): Plan {
  const mine = known.get(specification) ?? {};
  const cached = mine[shape];
  if (cached) return cached;
  const planWithScale = (scale: number) => {
    const planWithWidening = (widening: number) => arrangePlan(specification, labels, measure, shape, scale, widening);
    return map(WIDEN, planWithWidening);
  };
  const tried = flatMap(SCALES, planWithScale);
  const isPixelsAbovePixels = ({ pixels }: Plan) => pixels >= REFERENCE[shape].pixels;
  // Enough letters: the least text scale (the biggest pieces), then the narrowest board; else the largest letters.
  const plan = tried.find(isPixelsAbovePixels) ?? maxBy(tried, "pixels") ?? tried[0];
  known.set(specification, { ...mine, [shape]: plan });
  return plan;
}
