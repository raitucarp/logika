import { includes, intersection, pickBy } from "lodash-es";
import { formationOf, possible, type Formation, type Moves } from "./rules";
import type { Assign, RoundSpec, Spec } from "./types";

/** One round of the level, with its names and the moves it allows. */
export interface RoundInfo {
  spec: RoundSpec;
  index: number;
  /** Sashes cannot be moved (chant formations, walk-backs, tied rounds). */
  locked: boolean;
  moves: Moves;
  /** Full name (toasts). */
  name: (id: string) => string;
  /** In-world label (over a dancer, in front of a mat). */
  label: (id: string) => string;
  /** Short tag of a dancer on the mat chips (its own tag, or its initial). */
  tag: (id: string) => string;
}

export const roundInfo = (spec: Spec, r: RoundSpec, index: number): RoundInfo => {
  const name = (id: string) => spec.names[id] ?? id;
  return {
    spec: r,
    index,
    locked: r.kind !== "atur" || !!r.kunci,
    moves: { kind: r.kind, contract: r.contract, gulung: !!r.gulung && r.kind === "atur", kunci: !!r.kunci, all: r.mats },
    name,
    label: (id) => spec.tags?.[id] ?? name(id),
    tag: (id) => spec.tags?.[id] ?? name(id).charAt(0),
  };
};

export interface Seating {
  assign: Assign;
  rolled: string[];
}

/** The formation a round opens with ("keep": the dancers and mats still here stay as they were). */
export function seatingFor(r: RoundSpec, prev: Seating): Seating {
  const keep = r.start === "keep";
  const assign = keep ? pickBy(prev.assign, (m, d) => includes(r.dancers, d) && includes(r.mats, m)) : { ...((r.start as Assign | undefined) ?? {}) };
  const rolled = r.rolled ?? (keep ? intersection(prev.rolled, r.mats) : []);
  return { assign, rolled };
}

export const formationIn = (info: RoundInfo, s: Seating): Formation => formationOf(info.spec.dancers, info.spec.mats, s.rolled, s.assign);

export const canBeDone = (info: RoundInfo, s: Seating) => possible(info.moves, formationIn(info, s));
