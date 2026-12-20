import { filter, find, findLast, reduce } from "lodash-es";
import type { SessionState } from "./state";
import type { ProgramRound, Specification, Start, TileSpecification, Round } from "./types";

/** What is in play, read from the spec and the session state. */

export const roundOf = ({ rounds }: Specification, { round }: SessionState) => rounds[round] ?? rounds[0];

export const programOf = (specification: Specification, state: SessionState): ProgramRound | null => {
  const round = roundOf(specification, state);
  return round.kind === "program" ? round : null;
};

/** The pieces in the program row, in order. */
export const tilesOf = (programRound: ProgramRound | null, ids: string[]): TileSpecification[] => {
  const accumulatePlacedTiles = (accumulator: TileSpecification[], id: string) => {
    const tile = find(programRound?.tiles ?? [], { id });
    return tile ? [...accumulator, tile] : accumulator;
  };
  return reduce(ids, accumulatePlacedTiles, []);
};

/** The chosen start value (or stand-in door). */
export const startOf = (specification: Specification, state: SessionState): Start | null =>
  programOf(specification, state)?.starts[state.start] ?? null;

const isProgram = (round: Round): round is ProgramRound => round.kind === "program";

/** The invited doors the house shows: this round's, or (for a proposal) the nearest program round's. */
export function houseTarget(specification: Specification, state: SessionState) {
  const { rounds } = specification;
  const programs = filter(rounds.slice(0, state.round + 1), isProgram);
  return (findLast(programs) ?? find(rounds, isProgram))?.target ?? null;
}
