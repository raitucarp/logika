import { includes, intersection, pickBy } from "lodash-es";
import { formationOf, possible, type Formation, type Moves } from "./rules";
import type { Assign, RoundSpec, Spec } from "./types";

/** One round of the level, with its names and the moves it allows. */
export interface RoundInfo {
  readonly spec: RoundSpec;
  readonly index: number;
  /** Sashes cannot be moved (chant formations, walk-backs, tied rounds). */
  readonly isLocked: boolean;
  readonly moves: Moves;
  /** Full name (toasts). */
  readonly name: (id: string) => string;
  /** In-world label (over a dancer, in front of a mat). */
  readonly label: (id: string) => string;
  /** Short tag of a dancer on the mat chips (its own tag, or its initial). */
  readonly tag: (id: string) => string;
}

export const roundInfo = (spec: Spec, round: RoundSpec, index: number): RoundInfo => {
  const { kind, kunci, contract, gulung } = round;
  const { tags } = spec;
  const name = (id: string) => spec.names[id] ?? id;
  return {
    spec: round,
    index,
    isLocked: kind !== "atur" || !!kunci,
    moves: { kind, contract, gulung: !!gulung && kind === "atur", kunci: !!kunci, all: round.mats },
    name,
    label: (id) => tags?.[id] ?? name(id),
    tag: (id) => tags?.[id] ?? name(id).charAt(0),
  };
};

export interface Seating {
  assign: Assign;
  rolled: string[];
}

/** The formation a round opens with ("keep": the dancers and mats still here stay as they were). */
export function seatingFor(round: RoundSpec, previous: Seating): Seating {
  const { start } = round;
  const shouldKeep = start === "keep";
  const assign = shouldKeep ? pickBy(previous.assign, (m, key) => includes(round.dancers, key) && includes(round.mats, m)) : { ...(start ?? {}) };
  const rolled = round.rolled ?? (shouldKeep ? intersection(previous.rolled, round.mats) : []);
  return { assign, rolled };
}

export const formationIn = ({ spec }: RoundInfo, { rolled, assign }: Seating): Formation => formationOf(spec.dancers, spec.mats, rolled, assign);

export const canBeDone = (info: RoundInfo, seating: Seating) => possible(info.moves, formationIn(info, seating));
