import { filter, minBy, uniq } from "lodash-es";
import { idOf, parseFrac, valueOf } from "./frac";
import type { GapPoint } from "./frac";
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
  lo: number;
  hi: number;
  marks: string[];
}

const v = (id: string) => valueOf(parseFrac(id));

export interface Answer {
  better: string;
  decoy: string | null;
  window: RulerWindow;
  seen: string[];
}

export function answer(g: GapPoint, flag: string, seen: string[]): Answer | null {
  const b = beat(g, flag);
  if (!b) return null;
  const better = idOf(b);
  const d = decoy(g, seen);
  const dec = d ? idOf(d) : null;
  const all = uniq([...seen, better, ...(dec ? [dec] : [])]);
  const w = zoomWindow(Math.min(v(dec ?? better), v(better)), v(flag));
  return { better, decoy: dec, window: { ...w, marks: filter(all, (id) => v(id) >= w.lo && v(id) <= w.hi) }, seen: all };
}

/** The smallest upper bound among some marks. */
export const leastBound = (g: GapPoint, marks: string[]) => minBy(filter(marks, (id) => !isMember(g, id)), v) ?? null;

/** Does the hunt end after this many rounds (or because nothing beats the flag)? */
export const huntOver = (step: LeastStep, rounds: number, beaten: boolean) => !beaten || (step.set.kind === "root2" && rounds >= step.rounds);

/** The windows an ideal player passes through (for the layout and the solver). */
export function idealWindows(step: LeastStep): RulerWindow[] {
  const g = gapOf(step.set);
  const walk = (flag: string | null, seen: string[], rounds: number, acc: RulerWindow[]): RulerWindow[] => {
    if (flag === null || rounds >= 8) return acc;
    const a = answer(g, flag, seen);
    if (!a || huntOver(step, rounds + 1, true)) return a ? [...acc, a.window] : acc;
    return walk(a.better, a.seen, rounds + 1, [...acc, a.window]);
  };
  return walk(leastBound(g, step.marks), step.marks, 0, [{ lo: step.lo, hi: step.hi, marks: step.marks }]);
}
