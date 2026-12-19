import { filter, find, findLast, reduce } from "lodash-es";
import type { SessionState } from "./state";
import type { ProgramRound, Spec, Start, TileSpec } from "./types";

/** What is in play, read from the spec and the session state. */

export const roundOf = ({ rounds }: Spec, { round }: SessionState) => rounds[round] ?? rounds[0];

export const programOf = (spec: Spec, state: SessionState): ProgramRound | null => {
  const round = roundOf(spec, state);
  return round.kind === "program" ? round : null;
};

/** The pieces in the program row, in order. */
export const tilesOf = (programRound: ProgramRound | null, ids: string[]): TileSpec[] =>
  reduce(
    ids,
    (acc: TileSpec[], id) => {
      const tile = find(programRound?.tiles ?? [], { id });
      return tile ? [...acc, tile] : acc;
    },
    []
  );

/** The chosen start value (or stand-in door). */
export const startOf = (spec: Spec, state: SessionState): Start | null => programOf(spec, state)?.starts[state.start] ?? null;

/** The invited doors the house shows: this round's, or (for a proposal) the nearest program round's. */
export function houseTarget(spec: Spec, state: SessionState) {
  const { rounds } = spec;
  const programs = filter(rounds.slice(0, state.round + 1), (round): round is ProgramRound => round.kind === "program");
  return (findLast(programs) ?? find(rounds, (round): round is ProgramRound => round.kind === "program"))?.target ?? null;
}
