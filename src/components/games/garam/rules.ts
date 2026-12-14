import { every, filter, find, findIndex, last, map, some, toPairs } from "lodash-es";
import { endless, edgeGhost, keyOf, laneOf, lanePans, laneSize, panOf, samePan } from "./order";
import type { Lanes, Pan } from "./types";

/**
 * Pure rules of the raking path. A step is judged in the order the concept
 * asks: a pan raked twice, a pan beyond the visible edge (or Mas Hasan's
 * endless lane walking off it), a jump, a lane left unfinished or taken out
 * of order, and finally Nurul's pencilled numbers.
 */

export interface StepContext {
  rows: number;
  cols: number;
  path: Pan[];
  lanes: Lanes;
  clues: Record<string, number>;
  offset: number;
  trap: boolean;
}

export type StepVerdict =
  | { kind: "ok"; number: number; finished: number | null }
  | { kind: "raked"; number: number }
  | { kind: "back" }
  | { kind: "ghost" }
  | { kind: "trap" }
  | { kind: "jump" }
  | { kind: "lane"; lane: number; left: Pan[] }
  | { kind: "order"; lane: number; next: number }
  | { kind: "clue"; at: Pan; want: number; got: number }
  | { kind: "promised"; at: Pan; got: number };

export const inWindow = (rows: number, cols: number, [n, m]: Pan) => n >= 0 && m >= 0 && n < rows && m < cols;
const onEdge = ([n, m]: Pan) => n === 0 || m === 0;
export const adjacent = (a: Pan, b: Pan) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) === 1;

/** Pak Rasyid steps to a neighbouring pan (also slantwise), or walks the dike from one edge pan to another. */
export const reachable = (head: Pan, t: Pan) => adjacent(head, t) || (onEdge(head) && onEdge(t));

export const isRaked = (path: Pan[], p: Pan) => some(path, (q) => samePan(p, q));
export const headOf = (path: Pan[]): Pan => last(path) ?? [0, 0];
const countIn = (c: StepContext, lane: number) => filter(c.path, (p) => laneOf(c.lanes, p) === lane).length;
const sizeOf = (c: StepContext, lane: number) => laneSize(c.lanes, lane, c.rows * c.cols);

/** The lane Pak Rasyid works in, and whether it is finished. */
export function laneState(c: StepContext) {
  const lane = laneOf(c.lanes, headOf(c.path));
  const done = countIn(c, lane) >= sizeOf(c, lane);
  return { lane, done, left: filter(lanePans(c.lanes, lane, c.rows, c.cols), (p) => !isRaked(c.path, p)) };
}

const laneVerdict = (c: StepContext, t: Pan): StepVerdict | null => {
  if (c.lanes === "free") return null;
  const now = laneState(c);
  const target = laneOf(c.lanes, t);
  if (!now.done) return target === now.lane ? null : { kind: "lane", lane: now.lane, left: now.left };
  return target === now.lane + 1 ? null : { kind: "order", lane: now.lane, next: now.lane + 1 };
};

const clueVerdict = (c: StepContext, t: Pan, got: number): StepVerdict | null => {
  const want = c.clues[keyOf(t)];
  if (want !== undefined && want !== got) return { kind: "clue", at: t, want, got };
  const other = find(toPairs(c.clues), ([k, v]) => v === got && k !== keyOf(t));
  return other ? { kind: "promised", at: panOf(other[0]), got } : null;
};

export function judgeStep(c: StepContext, t: Pan): StepVerdict {
  const head = headOf(c.path);
  const at = findIndex(c.path, (p) => samePan(p, t));
  if (at >= 0) return at === c.path.length - 2 ? { kind: "back" } : { kind: "raked", number: c.offset + at };
  if (!inWindow(c.rows, c.cols, t)) {
    const walksOff = c.trap && endless(c.lanes) && samePan(t, edgeGhost(c.lanes, c.rows, c.cols)) && adjacent(head, t);
    return walksOff ? { kind: "trap" } : { kind: "ghost" };
  }
  if (!reachable(head, t)) return { kind: "jump" };
  const got = c.offset + c.path.length;
  const lane = laneVerdict(c, t);
  if (lane) return lane;
  const clue = clueVerdict(c, t, got);
  if (clue) return clue;
  const after = { ...c, path: [...c.path, t] };
  const mine = laneOf(c.lanes, t);
  const finished = c.lanes !== "free" && Number.isFinite(sizeOf(c, mine)) && countIn(after, mine) >= sizeOf(c, mine) ? mine : null;
  return { kind: "ok", number: got, finished };
}

/** The round's goal is met: enough pans raked and every stake has a number. */
export const goalMet = (path: Pan[], goal: number | undefined, flags: Pan[] | undefined) =>
  path.length >= (goal ?? 0) && every(flags ?? [], (f) => isRaked(path, f));

/** Every pan the next step may go to without breaking a rule. */
export const legalSteps = (c: StepContext, pans: Pan[]) => filter(pans, (p) => judgeStep(c, p).kind === "ok");

/** The tally number a raked pan carries (null: not raked). */
export const numberAt = (path: Pan[], offset: number, p: Pan) => {
  const i = findIndex(path, (q) => samePan(p, q));
  return i >= 0 ? offset + i : null;
};

/** Pans of the path, keyed, with their numbers. */
export const numbered = (path: Pan[], offset: number) => map(path, (p, i) => ({ key: keyOf(p), pan: p, number: offset + i }));

/** Cost of a play: two per mistake, one per undo or hint. */
export const costOf = (mistakes: number, undos: number, hints: number) => 2 * mistakes + undos + hints;

export const starsFor = (cost: number, [s3, s2]: [number, number] = [1, 4]): 1 | 2 | 3 => (cost <= s3 ? 3 : cost <= s2 ? 2 : 1);
