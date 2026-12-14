import { find, some } from "lodash-es";
import { edgeGhost, windowPans } from "./order";
import { goalMet, headOf, judgeStep, legalSteps, type StepContext } from "./rules";
import type { Pan } from "./types";

/**
 * A small depth-first search over the raking path: can the round still be
 * finished from here, and which next pan keeps it finishable (the hint)?
 * Windows are at most a few dozen pans and lanes cut the branching, so the
 * search is quick; a node budget keeps it bounded anyway.
 */

export interface Goal {
  goal?: number;
  flags?: Pan[];
}

const BUDGET = 40000;

function search(c: StepContext, g: Goal, pans: Pan[], left: { nodes: number }): boolean {
  if (goalMet(c.path, g.goal, g.flags)) return true;
  left.nodes -= 1;
  if (left.nodes <= 0) return false;
  return some(legalSteps(c, pans), (p) => search({ ...c, path: [...c.path, p] }, g, pans, left));
}

/** Can the goal still be reached without undoing anything? */
export function solvable(c: StepContext, g: Goal) {
  return search(c, g, windowPans(c.rows, c.cols), { nodes: BUDGET });
}

/**
 * A safe next pan: one after which the goal can still be reached. In Mas
 * Hasan's endless round the safe step walks on along the lane, and past
 * the last visible pan, off the edge.
 */
export function hintStep(c: StepContext, g: Goal): Pan | null {
  const pans = windowPans(c.rows, c.cols);
  if (c.trap) {
    const ghost = edgeGhost(c.lanes, c.rows, c.cols);
    if (judgeStep(c, ghost).kind === "trap") return ghost;
    const [n, m] = headOf(c.path);
    const next: Pan = c.lanes === "cols" ? [n + 1, m] : [n, m + 1];
    return judgeStep(c, next).kind === "ok" ? next : null;
  }
  const left = { nodes: BUDGET };
  return find(legalSteps(c, pans), (p) => search({ ...c, path: [...c.path, p] }, g, pans, left)) ?? null;
}
