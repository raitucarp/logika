import { filter, find, findLast, reduce } from "lodash-es";
import type { SessionState } from "./state";
import type { ProgramRound, Spec, Start, TileSpec } from "./types";

/** What is in play, read from the spec and the session state. */

export const roundOf = (spec: Spec, state: SessionState) => spec.rounds[state.round] ?? spec.rounds[0];

export const programOf = (spec: Spec, state: SessionState): ProgramRound | null => {
  const r = roundOf(spec, state);
  return r.kind === "program" ? r : null;
};

/** The pieces in the program row, in order. */
export const tilesOf = (r: ProgramRound | null, ids: string[]): TileSpec[] =>
  reduce(
    ids,
    (acc: TileSpec[], id) => {
      const t = find(r?.tiles ?? [], { id });
      return t ? [...acc, t] : acc;
    },
    []
  );

/** The chosen start value (or stand-in door). */
export const startOf = (spec: Spec, state: SessionState): Start | null => programOf(spec, state)?.starts[state.start] ?? null;

/** The invited doors the house shows: this round's, or (for a proposal) the nearest program round's. */
export function houseTarget(spec: Spec, state: SessionState) {
  const programs = filter(spec.rounds.slice(0, state.round + 1), (r): r is ProgramRound => r.kind === "program");
  return (findLast(programs) ?? find(spec.rounds, (r): r is ProgramRound => r.kind === "program"))?.target ?? null;
}
