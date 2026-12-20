import { includes, intersection, pickBy } from "lodash-es";
import { possible, type Moves } from "./rules";
import { formationOf, type Formation } from "./formation";
import type { Assign, RoundSpecification, Specification } from "./types";

/** One round of the level, with its names and the moves it allows. */
export interface RoundInformation {
  readonly specification: RoundSpecification;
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

export const roundInformation = (
  specification: Specification,
  round: RoundSpecification,
  index: number
): RoundInformation => {
  const { kind, kunci, contract, gulung } = round;
  const { tags } = specification;
  const name = (id: string) => specification.names[id] ?? id;
  return {
    specification: round,
    index,
    isLocked: kind !== "atur" || !!kunci,
    moves: { kind, contract, gulung: !!gulung && kind === "atur", kunci: !!kunci, all: round.rugs },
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
export function seatingFor(round: RoundSpecification, previous: Seating): Seating {
  const { start } = round;
  const shouldKeep = start === "keep";
  const isStillSeated = (rug: string, key: string) => includes(round.dancers, key) && includes(round.rugs, rug);
  const assign = shouldKeep ? pickBy(previous.assign, isStillSeated) : { ...(start ?? {}) };
  const rolled = round.rolled ?? (shouldKeep ? intersection(previous.rolled, round.rugs) : []);
  return { assign, rolled };
}

export const formationIn = ({ specification }: RoundInformation, { rolled, assign }: Seating): Formation =>
  formationOf(specification.dancers, specification.rugs, rolled, assign);

export const canBeDone = (information: RoundInformation, seating: Seating) =>
  possible(information.moves, formationIn(information, seating));
