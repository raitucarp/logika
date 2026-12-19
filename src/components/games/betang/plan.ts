import { filter, flatMap, map, max, maxBy, times } from "lodash-es";
import { pxPerUnit } from "./frame";
import { DOORS, flowRows, HOUSE, REFERENCE, RIBBON, TEXT, type ScreenBox, type Shape } from "./layout";
import type { Measure } from "./sprites";
import { startTexts, wrapLines } from "./text";
import type { Labels, ProgramRound, Round, Spec } from "./types";

/**
 * The arrangement of one level for one canvas shape: the text scale, the
 * door spacing of the betang, the roll-call ribbon, the board's rows
 * (enough for the busiest round of the level) and the box the camera
 * frames. Of all text scales tried the planner keeps the smallest whose
 * letters reach the shape's target size on its reference canvas, failing
 * that the one with the largest letters.
 */

/** Board rows, in units of the text size t. */
export const ROW = { pad: 0.4, title: 1.35, line: 1.2, turn: 1.0, chip: 1.35, gap: 0.3, ctrl: 1.38 };
/** Gap between items in a row (world units). */
export const GAP = 0.16;
/** Widest door number the betang shows (three characters, such as −50 or 400). */
const WIDEST_DOOR = "−88";

export interface Plan {
  readonly shape: Shape;
  readonly ui: number;
  /** Text size (sprite height). */
  readonly t: number;
  readonly doors: number;
  readonly dx: number;
  readonly houseW: number;
  readonly ribbon: number;
  readonly chipW: number;
  readonly board: { readonly w: number; readonly innerW: number; readonly h: number; readonly top: number; readonly z: number; readonly lines: number; readonly ctrl: number };
  readonly box: ScreenBox;
  readonly px: number;
}

/** Lines a round shows on the board (tall canvases show only the first line of a program round). */
export const roundLines = ({ kind, lines }: Round, shape: Shape) => (kind === "program" && shape !== "wide" ? lines.slice(0, 1) : lines);

/** Program and palette items of a round, with the buttons flowed after the palette. */
export function controlRows(programRound: ProgramRound, labels: Labels, t: number, innerW: number, measure: Measure) {
  const { tiles, starts, slots } = programRound;
  const tileW = map(tiles, ({ text }) => measure(text, t));
  const slotW = Math.max(max(tileW) ?? 0, measure(labels.slotEmpty, t));
  const startW = max(map(startTexts(labels, programRound), (startText) => measure(startText, t))) ?? 0;
  const prog = flowRows([...(starts.length ? [startW] : []), ...times(slots, () => slotW)], innerW, GAP);
  const pal = flowRows([...tileW, measure(labels.btnRun, t), measure(labels.btnClear, t)], innerW, GAP);
  return { prog, pal, slotW };
}

/** Arrangement at text scale `ui`, the board `widen` times as wide as the shape's door row (the row then shows more doors). */
export function arrangePlan(spec: Spec, labels: Labels, measure: Measure, shape: Shape, ui: number, widen = 1): Plan {
  const { rounds } = spec;
  const t = TEXT * ui;
  const dx = Math.max(1.0, measure(WIDEST_DOOR, t) + 0.22);
  const width = DOORS[shape] * dx * widen;
  const doors = Math.max(DOORS[shape], 2 * Math.floor((width / dx - 1) / 2) + 1);
  const houseW = doors * dx;
  const innerW = width - 2 * ROW.pad * t;
  const programs = filter(rounds, (round): round is ProgramRound => round.kind === "program");
  const asks = flatMap(programs, (programRound) => map(programRound.ask ?? [], (x) => labels.askLine.replace("{x}", String(x))));
  const lines = max([...map(rounds, (round) => wrapLines(roundLines(round, shape), innerW, t, measure).length), ...map(asks, (ask) => wrapLines([ask], innerW, t, measure).length)]) ?? 1;
  const ctrl = max([1, ...map(programs, (programRound) => {
    const c = controlRows(programRound, labels, t, innerW, measure);
    return c.prog.length + c.pal.length;
  })]) ?? 1;
  const judgeCalls = flatMap(rounds, (round) => (round.kind === "judge" ? round.calls : []));
  const chipW = (max(map([WIDEST_DOOR, ...judgeCalls], (c) => measure(c, t))) ?? 0) + 0.06;
  const tailW = max(map([labels.ribbonMore, labels.ribbonEnd, labels.ribbonEmpty], (c) => measure(c, t))) ?? 0;
  const ribbon = Math.max(4, Math.min(RIBBON[shape], Math.floor((innerW - tailW) / (chipW + GAP))));
  const height = t * (2 * ROW.pad + ROW.title + lines * ROW.line + ROW.turn + ROW.chip + 2 * ROW.gap + ctrl * ROW.ctrl);
  const top = 0.8165 * HOUSE.floor - 0.5774 * HOUSE.depth - 0.08;
  const z = (height - top) / 0.5774;
  const houseTop = 0.8165 * (HOUSE.floor + HOUSE.door + 0.1) + t;
  const half = Math.max(houseW, width) / 2;
  const box = { sx0: -half, sx1: half, sy0: top - height, sy1: houseTop };
  const ref = REFERENCE[shape];
  const px = (2 / 3) * t * pxPerUnit(box, ref.w, ref.h);
  return { shape, ui, t, doors, dx, houseW, ribbon, chipW, board: { w: width, innerW, h: height, top, z, lines, ctrl }, box, px };
}

const SCALES = [0.9, 1, 1.1, 1.2, 1.35, 1.5, 1.65, 1.8, 2, 2.2, 2.4, 2.6];
const WIDEN = [1, 1.15, 1.3, 1.45];
const known = new WeakMap<Spec, Partial<Record<Shape, Plan>>>();

/** The level's arrangement for a canvas shape (planned once per level and shape). */
export function bestPlan(spec: Spec, labels: Labels, shape: Shape, measure: Measure): Plan {
  const mine = known.get(spec) ?? {};
  const cached = mine[shape];
  if (cached) return cached;
  const tried = flatMap(SCALES, (u) => map(WIDEN, (k) => arrangePlan(spec, labels, measure, shape, u, k)));
  // Enough letters: the least text scale (the biggest pieces), then the narrowest board; else the largest letters.
  const plan = tried.find(({ px }) => px >= REFERENCE[shape].px) ?? maxBy(tried, "px") ?? tried[0];
  known.set(spec, { ...mine, [shape]: plan });
  return plan;
}
