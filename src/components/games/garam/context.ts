import { filter, upperFirst } from "lodash-es";
import { endless, lanePans } from "./order";
import { isRaked, laneState, type StepContext } from "./rules";
import type { Goal } from "./solver";
import type { SessionState } from "./state";
import { fill, laneName } from "./text";
import type { Labels, Pan, RakeRound, Round, Spec } from "./types";

/** The rules' view of the session: the step context and goal of a raking round, and the board's status line. */

export const ctxOf = ({ rows, cols, offset }: Spec, { path, lanes }: SessionState, { clues, trap }: RakeRound): StepContext => ({
  rows,
  cols,
  path,
  lanes: lanes ?? "free",
  clues: clues ?? {},
  offset: offset ?? 0,
  trap: !!trap,
});

export const goalOf = ({ goal, flags }: RakeRound): Goal => ({ goal, flags });

/** The pans the board points the player to: what is left of the lane in work, or the whole next lane. */
export function lanePansNow(spec: Spec, state: SessionState, rakeRound: RakeRound): Pan[] {
  const { rows, cols } = spec;
  if (!state.lanes || state.lanes === "free") return [];
  const now = laneState(ctxOf(spec, state, rakeRound));
  return now.isDone ? filter(lanePans(state.lanes, now.lane + 1, rows, cols), (pan) => !isRaked(state.path, pan)) : now.left;
}

/** The status line of the board for a round (null: none). */
export function statusOf(spec: Spec, state: SessionState, labels: Labels, round: Round): string | null {
  if (round.kind !== "rake") return null;
  if (!state.lanes) return labels.boardChoose;
  if (state.lanes === "free") return fill(labels.boardNext, { k: (spec.offset ?? 0) + state.path.length });
  const now = laneState(ctxOf(spec, state, round));
  if (endless(state.lanes)) return upperFirst(fill(labels.boardLaneEndless, { lane: laneName(labels, state.lanes, now.lane) }));
  const lane = now.isDone ? now.lane + 1 : now.lane;
  return upperFirst(fill(labels.boardLane, { lane: laneName(labels, state.lanes, lane), left: lanePansNow(spec, state, round).length }));
}
