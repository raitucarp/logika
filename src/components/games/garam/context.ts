import { filter, upperFirst } from "lodash-es";
import { endless, lanePans } from "./order";
import { isRaked, laneState, type StepContext } from "./rules";
import type { Goal } from "./solver";
import type { SessionState } from "./state";
import { fill, laneName } from "./text";
import type { Labels, Pan, RakeRound, Round, Spec } from "./types";

/** The rules' view of the session: the step context and goal of a raking round, and the board's status line. */

export const ctxOf = (spec: Spec, state: SessionState, r: RakeRound): StepContext => ({
  rows: spec.rows,
  cols: spec.cols,
  path: state.path,
  lanes: state.lanes ?? "free",
  clues: r.clues ?? {},
  offset: spec.offset ?? 0,
  trap: !!r.trap,
});

export const goalOf = (r: RakeRound): Goal => ({ goal: r.goal, flags: r.flags });

/** The pans the board points the player to: what is left of the lane in work, or the whole next lane. */
export function lanePansNow(spec: Spec, state: SessionState, r: RakeRound): Pan[] {
  if (!state.lanes || state.lanes === "free") return [];
  const now = laneState(ctxOf(spec, state, r));
  return now.done ? filter(lanePans(state.lanes, now.lane + 1, spec.rows, spec.cols), (p) => !isRaked(state.path, p)) : now.left;
}

/** The status line of the board for a round (null: none). */
export function statusOf(spec: Spec, state: SessionState, labels: Labels, r: Round): string | null {
  if (r.kind !== "rake") return null;
  if (!state.lanes) return labels.boardChoose;
  if (state.lanes === "free") return fill(labels.boardNext, { k: (spec.offset ?? 0) + state.path.length });
  const now = laneState(ctxOf(spec, state, r));
  if (endless(state.lanes)) return upperFirst(fill(labels.boardLaneEndless, { lane: laneName(labels, state.lanes, now.lane) }));
  const lane = now.done ? now.lane + 1 : now.lane;
  return upperFirst(fill(labels.boardLane, { lane: laneName(labels, state.lanes, lane), left: lanePansNow(spec, state, r).length }));
}
