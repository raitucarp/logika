import { every, filter, find, findIndex, last, map, some, toPairs } from "lodash-es";
import { match } from "ts-pattern";
import { endless, edgeGhost, keyOf, laneOf, lanePans, laneSize, panOf, samePan } from "./order";
import type { Lanes, Pan } from "./types";

/**
 * Pure rules of the raking path. A step is judged in the order the concept
 * asks: a pan raked twice, a pan beyond the visible edge (or Mas Hasan's
 * endless lane walking off it), a jump, a lane left unfinished or taken out
 * of order, and finally Nurul's pencilled numbers.
 */

export interface StepContext {
  readonly rows: number;
  readonly cols: number;
  readonly path: Pan[];
  readonly lanes: Lanes;
  readonly clues: Record<string, number>;
  readonly offset: number;
  readonly trap: boolean;
}

export type StepVerdict =
  | { readonly kind: "ok"; readonly number: number; readonly finished: number | null }
  | { readonly kind: "raked"; readonly number: number }
  | { readonly kind: "back" }
  | { readonly kind: "ghost" }
  | { readonly kind: "trap" }
  | { readonly kind: "jump" }
  | { readonly kind: "lane"; readonly lane: number; readonly left: Pan[] }
  | { readonly kind: "order"; readonly lane: number; readonly next: number }
  | { readonly kind: "clue"; readonly at: Pan; readonly want: number; readonly got: number }
  | { readonly kind: "promised"; readonly at: Pan; readonly got: number };

export const inWindow = (rows: number, cols: number, [n, m]: Pan) => n >= 0 && m >= 0 && n < rows && m < cols;
const onEdge = ([n, m]: Pan) => n === 0 || m === 0;
export const adjacent = (pan: Pan, otherPan: Pan) => Math.max(Math.abs(pan[0] - otherPan[0]), Math.abs(pan[1] - otherPan[1])) === 1;

/** Pak Rasyid steps to a neighbouring pan (also slantwise), or walks the dike from one edge pan to another. */
export const reachable = (head: Pan, pan: Pan) => adjacent(head, pan) || (onEdge(head) && onEdge(pan));

export const isRaked = (path: Pan[], pan: Pan) => some(path, (candidatePan) => samePan(pan, candidatePan));
export const headOf = (path: Pan[]): Pan => last(path) ?? [0, 0];
const countIn = (stepContext: StepContext, lane: number) => filter(stepContext.path, (pan) => laneOf(stepContext.lanes, pan) === lane).length;
const sizeOf = ({ lanes, rows, cols }: StepContext, lane: number) => laneSize(lanes, lane, rows * cols);

/** The lane Pak Rasyid works in, and whether it is finished. */
export function laneState(stepContext: StepContext) {
  const { rows, cols } = stepContext;
  const lane = laneOf(stepContext.lanes, headOf(stepContext.path));
  const isDone = countIn(stepContext, lane) >= sizeOf(stepContext, lane);
  return { lane, isDone, left: filter(lanePans(stepContext.lanes, lane, rows, cols), (pan) => !isRaked(stepContext.path, pan)) };
}

const laneVerdict = (stepContext: StepContext, pan: Pan): StepVerdict | null => {
  if (stepContext.lanes === "free") return null;
  const now = laneState(stepContext);
  const target = laneOf(stepContext.lanes, pan);
  if (!now.isDone) return target === now.lane ? null : { kind: "lane", lane: now.lane, left: now.left };
  return target === now.lane + 1 ? null : { kind: "order", lane: now.lane, next: now.lane + 1 };
};

const clueVerdict = ({ clues }: StepContext, pan: Pan, got: number): StepVerdict | null => {
  const want = clues[keyOf(pan)];
  if (want !== undefined && want !== got) return { kind: "clue", at: pan, want, got };
  const other = find(toPairs(clues), ([k, v]) => v === got && k !== keyOf(pan));
  return other ? { kind: "promised", at: panOf(other[0]), got } : null;
};

export function judgeStep(stepContext: StepContext, pan: Pan): StepVerdict {
  const { offset, rows, cols, trap } = stepContext;
  const head = headOf(stepContext.path);
  const at = findIndex(stepContext.path, (candidatePan) => samePan(candidatePan, pan));
  if (at >= 0) return at === stepContext.path.length - 2 ? { kind: "back" } : { kind: "raked", number: offset + at };
  if (!inWindow(rows, cols, pan)) {
    const isWalkingOff = trap && endless(stepContext.lanes) && samePan(pan, edgeGhost(stepContext.lanes, rows, cols)) && adjacent(head, pan);
    return isWalkingOff ? { kind: "trap" } : { kind: "ghost" };
  }
  if (!reachable(head, pan)) return { kind: "jump" };
  const got = offset + stepContext.path.length;
  const lane = laneVerdict(stepContext, pan);
  if (lane) return lane;
  const clue = clueVerdict(stepContext, pan, got);
  if (clue) return clue;
  const after = { ...stepContext, path: [...stepContext.path, pan] };
  const mine = laneOf(stepContext.lanes, pan);
  const finished = stepContext.lanes !== "free" && Number.isFinite(sizeOf(stepContext, mine)) && countIn(after, mine) >= sizeOf(stepContext, mine) ? mine : null;
  return { kind: "ok", number: got, finished };
}

/** The round's goal is met: enough pans raked and every stake has a number. */
export const goalMet = (path: Pan[], goal: number | undefined, flags: Pan[] | undefined) =>
  path.length >= (goal ?? 0) && every(flags ?? [], (pan) => isRaked(path, pan));

/** Every pan the next step may go to without breaking a rule. */
export const legalSteps = (stepContext: StepContext, pans: Pan[]) => filter(pans, (pan) => judgeStep(stepContext, pan).kind === "ok");

/** The tally number a raked pan carries (null: not raked). */
export const numberAt = (path: Pan[], offset: number, pan: Pan) => {
  const index = findIndex(path, (candidatePan) => samePan(pan, candidatePan));
  return index >= 0 ? offset + index : null;
};

/** Pans of the path, keyed, with their numbers. */
export const numbered = (path: Pan[], offset: number) => map(path, (pan, index) => ({ key: keyOf(pan), pan, number: offset + index }));

/** Cost of a play: two per mistake, one per undo or hint. */
export const costOf = (mistakes: number, undos: number, hints: number) => 2 * mistakes + undos + hints;

export const starsFor = (cost: number, [s3, s2]: [number, number] = [1, 4]): 1 | 2 | 3 => match(cost)
  .returnType<1 | 2 | 3>()
  .when(() => cost <= s3, () => 3)
  .when(() => cost <= s2, () => 2)
  .otherwise(() => 1);
