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

interface Left {
  nodes: number;
}

function search(stepContext: StepContext, goal: Goal, pans: Pan[], left: Left): boolean {
  if (goalMet(stepContext.path, goal.goal, goal.flags)) return true;
  left.nodes -= 1;
  if (left.nodes <= 0) return false;
  const leadsToGoal = (pan: Pan) => search({ ...stepContext, path: [...stepContext.path, pan] }, goal, pans, left);
  return some(legalSteps(stepContext, pans), leadsToGoal);
}

/** Can the goal still be reached without undoing anything? */
export function solvable(stepContext: StepContext, goal: Goal) {
  const { rows, columns } = stepContext;
  return search(stepContext, goal, windowPans(rows, columns), { nodes: BUDGET });
}

/**
 * A safe next pan: one after which the goal can still be reached. In Mas
 * Hasan's endless round the safe step walks on along the lane, and past
 * the last visible pan, off the edge.
 */
export function hintStep(stepContext: StepContext, goal: Goal): Pan | null {
  const { rows, columns, trap } = stepContext;
  const pans = windowPans(rows, columns);
  if (trap) {
    const ghost = edgeGhost(stepContext.lanes, rows, columns);
    if (judgeStep(stepContext, ghost).kind === "trap") return ghost;
    const [row, column] = headOf(stepContext.path);
    const next: Pan = stepContext.lanes === "cols" ? [row + 1, column] : [row, column + 1];
    return judgeStep(stepContext, next).kind === "ok" ? next : null;
  }
  const left = { nodes: BUDGET };
  const leadsToGoal = (pan: Pan) => search({ ...stepContext, path: [...stepContext.path, pan] }, goal, pans, left);
  return find(legalSteps(stepContext, pans), leadsToGoal) ?? null;
}
