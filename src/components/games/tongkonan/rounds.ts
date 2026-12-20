import { filter, minBy, uniq } from "lodash-es";
import { idOf, parseFraction, valueOf } from "./fraction";
import type { GapPoint } from "./fraction";
import { beat, decoy, gapOf, isMember, zoomWindow } from "./gap";
import type { LeastStep } from "./types";

/**
 * Rounds of the least-upper-bound hunt. When the flag stands on the
 * smallest drawn upper bound, Ne' Lai answers with a smaller upper bound
 * (and a decoy member just below the gap), and the ruler zooms to show
 * them. For √2 there is always an answer; for a fraction bound the answer
 * runs out at the bound itself.
 */

export interface RulerWindow {
  readonly low: number;
  readonly high: number;
  readonly marks: string[];
}

const markValue = (id: string) => valueOf(parseFraction(id));

export interface Answer {
  readonly better: string;
  readonly decoy: string | null;
  readonly window: RulerWindow;
  readonly seen: string[];
}

export function answer(gapPoint: GapPoint, flag: string, seen: string[]): Answer | null {
  const fraction = beat(gapPoint, flag);
  if (!fraction) return null;
  const better = idOf(fraction);
  const currentFraction = decoy(gapPoint, seen);
  const decrement = currentFraction ? idOf(currentFraction) : null;
  const all = uniq([...seen, better, ...(decrement ? [decrement] : [])]);
  const zoomedWindow = zoomWindow(Math.min(markValue(decrement ?? better), markValue(better)), markValue(flag));
  const isMarkInWindow = (id: string) => markValue(id) >= zoomedWindow.low && markValue(id) <= zoomedWindow.high;
  return { better, decoy: decrement, window: { ...zoomedWindow, marks: filter(all, isMarkInWindow) }, seen: all };
}

/** The smallest upper bound among some marks. */
export const leastBound = (gapPoint: GapPoint, marks: string[]) => {
  const isNotMemberGapPoint = (id: string) => !isMember(gapPoint, id);
  return minBy(filter(marks, isNotMemberGapPoint), markValue) ?? null;
};

/** Does the hunt end after this many rounds (or because nothing beats the flag)? */
export const huntOver = (step: LeastStep, rounds: number, isBeaten: boolean) =>
  !isBeaten || (step.set.kind === "root2" && rounds >= step.rounds);

/** The windows an ideal player passes through (for the layout and the solver). */
export function idealWindows(step: LeastStep): RulerWindow[] {
  const gap = gapOf(step.set);
  const walk = (flag: string | null, seen: string[], rounds: number, accumulator: RulerWindow[]): RulerWindow[] => {
    if (flag === null || rounds >= 8) return accumulator;
    const currentAnswer = answer(gap, flag, seen);
    if (!currentAnswer || huntOver(step, rounds + 1, true))
      return currentAnswer ? [...accumulator, currentAnswer.window] : accumulator;
    return walk(currentAnswer.better, currentAnswer.seen, rounds + 1, [...accumulator, currentAnswer.window]);
  };
  return walk(leastBound(gap, step.marks), step.marks, 0, [{ low: step.low, high: step.high, marks: step.marks }]);
}
