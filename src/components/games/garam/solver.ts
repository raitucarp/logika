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
  readonly goal?: number;
  readonly flags?: Pan[];
}

const BUDGET = 40000;

function search(stepContext: StepContext, goal: Goal, pans: Pan[], left: { nodes: number }): boolean {
  if (goalMet(stepContext.path, goal.goal, goal.flags)) return true;
  left.nodes -= 1;
  if (left.nodes <= 0) return false;
  return some(legalSteps(stepContext, pans), (pan) => search({ ...stepContext, path: [...stepContext.path, pan] }, goal, pans, left));
}

/** Can the goal still be reached without undoing anything? */
export function solvable(stepContext: StepContext, goal: Goal) {
  const { rows, cols } = stepContext;
  return search(stepContext, goal, windowPans(rows, cols), { nodes: BUDGET });
}

/**
 * A safe next pan: one after which the goal can still be reached. In Mas
 * Hasan's endless round the safe step walks on along the lane, and past
 * the last visible pan, off the edge.
 */
export function hintStep(stepContext: StepContext, goal: Goal): Pan | null {
  const { rows, cols, trap } = stepContext;
  const pans = windowPans(rows, cols);
  if (trap) {
    const ghost = edgeGhost(stepContext.lanes, rows, cols);
    if (judgeStep(stepContext, ghost).kind === "trap") return ghost;
    const [n, m] = headOf(stepContext.path);
    const next: Pan = stepContext.lanes === "cols" ? [n + 1, m] : [n, m + 1];
    return judgeStep(stepContext, next).kind === "ok" ? next : null;
  }
  const left = { nodes: BUDGET };
  return find(legalSteps(stepContext, pans), (pan) => search({ ...stepContext, path: [...stepContext.path, pan] }, goal, pans, left)) ?? null;
}
