import { constant, every, filter, find, findIndex, last, map, some, toPairs } from "lodash-es";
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
  readonly columns: number;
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

export const inWindow = (rows: number, columns: number, [row, column]: Pan) =>
  row >= 0 && column >= 0 && row < rows && column < columns;
const onEdge = ([row, column]: Pan) => row === 0 || column === 0;
export const adjacent = (pan: Pan, otherPan: Pan) =>
  Math.max(Math.abs(pan[0] - otherPan[0]), Math.abs(pan[1] - otherPan[1])) === 1;

/** Pak Rasyid steps to a neighbouring pan (also slantwise), or walks the dike from one edge pan to another. */
export const reachable = (head: Pan, pan: Pan) => adjacent(head, pan) || (onEdge(head) && onEdge(pan));

export const isRaked = (path: Pan[], pan: Pan) => {
  const isSamePan = (candidatePan: Pan) => samePan(pan, candidatePan);
  return some(path, isSamePan);
};
export const headOf = (path: Pan[]): Pan => last(path) ?? [0, 0];
const countIn = (stepContext: StepContext, lane: number) => {
  const isInLane = (pan: Pan) => laneOf(stepContext.lanes, pan) === lane;
  return filter(stepContext.path, isInLane).length;
};
const sizeOf = ({ lanes, rows, columns }: StepContext, lane: number) => laneSize(lanes, lane, rows * columns);

/** The lane Pak Rasyid works in, and whether it is finished. */
export function laneState(stepContext: StepContext) {
  const { rows, columns } = stepContext;
  const lane = laneOf(stepContext.lanes, headOf(stepContext.path));
  const isDone = countIn(stepContext, lane) >= sizeOf(stepContext, lane);
  const isNotRakedPath = (pan: Pan) => !isRaked(stepContext.path, pan);
  return { lane, isDone, left: filter(lanePans(stepContext.lanes, lane, rows, columns), isNotRakedPath) };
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
  const isClueElsewhere = ([panKey, clueNumber]: [string, number]) => clueNumber === got && panKey !== keyOf(pan);
  const other = find(toPairs(clues), isClueElsewhere);
  return other ? { kind: "promised", at: panOf(other[0]), got } : null;
};

export function judgeStep(stepContext: StepContext, pan: Pan): StepVerdict {
  const { offset, rows, columns, trap } = stepContext;
  const head = headOf(stepContext.path);
  const isSteppedPan = (candidatePan: Pan) => samePan(candidatePan, pan);
  const at = findIndex(stepContext.path, isSteppedPan);
  if (at >= 0) return at === stepContext.path.length - 2 ? { kind: "back" } : { kind: "raked", number: offset + at };
  if (!inWindow(rows, columns, pan)) {
    const isWalkingOff =
      trap &&
      endless(stepContext.lanes) &&
      samePan(pan, edgeGhost(stepContext.lanes, rows, columns)) &&
      adjacent(head, pan);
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
  const finished =
    stepContext.lanes !== "free" &&
    Number.isFinite(sizeOf(stepContext, mine)) &&
    countIn(after, mine) >= sizeOf(stepContext, mine)
      ? mine
      : null;
  return { kind: "ok", number: got, finished };
}

/** The round's goal is met: enough pans raked and every stake has a number. */
export const goalMet = (path: Pan[], goal: number | undefined, flags: Pan[] | undefined) => {
  const isRakedPath = (pan: Pan) => isRaked(path, pan);
  return path.length >= (goal ?? 0) && every(flags ?? [], isRakedPath);
};

/** Every pan the next step may go to without breaking a rule. */
export const legalSteps = (stepContext: StepContext, pans: Pan[]) => {
  const isOk = (pan: Pan) => judgeStep(stepContext, pan).kind === "ok";
  return filter(pans, isOk);
};

/** The tally number a raked pan carries (null: not raked). */
export const numberAt = (path: Pan[], offset: number, pan: Pan) => {
  const isSamePan = (candidatePan: Pan) => samePan(pan, candidatePan);
  const index = findIndex(path, isSamePan);
  return index >= 0 ? offset + index : null;
};

/** Pans of the path, keyed, with their numbers. */
export const numbered = (path: Pan[], offset: number) => {
  const numberPan = (pan: Pan, index: number) => ({ key: keyOf(pan), pan, number: offset + index });
  return map(path, numberPan);
};

/** Cost of a play: two per mistake, one per undo or hint. */
export const costOf = (mistakes: number, undos: number, hints: number) => 2 * mistakes + undos + hints;

export const starsFor = (cost: number, [threeStarCost, twoStarCost]: [number, number] = [1, 4]): 1 | 2 | 3 =>
  match(cost)
    .returnType<1 | 2 | 3>()
    .when(constant(cost <= threeStarCost), constant(3))
    .when(constant(cost <= twoStarCost), constant(2))
    .otherwise(constant(1));
