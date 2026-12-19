import { filter, find, flatMap, last, map, some, uniqBy } from "lodash-es";
import { P, match } from "ts-pattern";
import type { Pair, SeasonSpec, Spec } from "./types";

/**
 * Pure rules of the harbour net. The harbours are V, the lanes are E ⊆ V²:
 * ⟨a, b⟩ ∈ E is a lane from a to b; it says nothing about b to a.
 */

export const pairKey = ([a, b]: Pair) => `${a}>${b}`;
export const samePair = (pair: Pair, otherPair: Pair) => pair[0] === otherPair[0] && pair[1] === otherPair[1];
export const hasPair = (list: Pair[], pair: Pair) => some(list, (candidatePair) => samePair(candidatePair, pair));
export const flip = ([a, b]: Pair): Pair => [b, a];
export const isLoop = ([a, b]: Pair) => a === b;

export const seasonOf = ({ seasons }: Spec, pair: Pair): SeasonSpec | undefined => find(seasons ?? [], (season) => samePair(season.pair, pair));

/** The monsoon has already closed the lane on this day. */
export const closedOn = (spec: Spec, pair: Pair, day: number) => {
  const closes = seasonOf(spec, pair)?.closes;
  return closes !== undefined && day >= closes;
};

/** The lane is still waiting for its season on this day. */
export const waitingOn = (spec: Spec, pair: Pair, day: number) => {
  const opens = seasonOf(spec, pair)?.opens;
  return opens !== undefined && day < opens;
};

/** A ship leaving on `day` may sail ⟨a, b⟩. */
export const openOn = (spec: Spec, pair: Pair, day: number) => hasPair(spec.lanes, pair) && !closedOn(spec, pair, day) && !waitingOn(spec, pair, day);

/** The lane can still be sailed on `day` or later. */
export const usableFrom = (spec: Spec, pair: Pair, day: number) => hasPair(spec.lanes, pair) && !closedOn(spec, pair, day);

/**
 * Shortest route from `from` to `to` along lanes still usable from `day`
 * (breadth first): the harbours visited, `[from]` when they coincide, null
 * when no path follows the arrows.
 */
export function pathBetween(spec: Spec, from: string, to: string, day: number): string[] | null {
  const step = (frontier: string[][], seen: Set<string>): string[] | null => {
    const hit = find(frontier, (path) => last(path) === to);
    if (hit) return hit;
    const next = uniqBy(
      flatMap(frontier, (path) =>
        map(
          filter(spec.lanes, ([a, b]) => a === last(path) && !seen.has(b) && usableFrom(spec, [a, b], day)),
          ([, b]) => [...path, b]
        )
      ),
      last
    );
    return next.length ? step(next, new Set([...seen, ...map(next, (p) => last(p) ?? "")])) : null;
  };
  return step([[from]], new Set([from]));
}

export const reaches = (spec: Spec, from: string, to: string, day: number) => pathBetween(spec, from, to, day) !== null;

/** Why a harbour cannot be sailed to right now, or null when the lane is open. */
export type SailBlock = "noLane" | "reverse" | "closed" | "notYet" | "loopNone";

export function blockOf(spec: Spec, at: string, to: string, day: number): SailBlock | null {
  const { lanes } = spec;
  const pair: Pair = [at, to];
  return match({ isOpen: openOn(spec, pair, day), isLane: hasPair(lanes, pair), isBack: hasPair(lanes, flip(pair)), isLoop: isLoop(pair) })
    .with({ isOpen: true }, () => null)
    .with({ isLane: true }, () => (closedOn(spec, pair, day) ? ("closed" as const) : ("notYet" as const)))
    .with({ isLoop: true }, () => "loopNone" as const)
    .with({ isBack: true }, () => "reverse" as const)
    .with({ isLane: P.boolean }, () => "noLane" as const)
    .exhaustive();
}

/** Lanes whose season changes when the day becomes `day`. */
export const closingAt = ({ seasons }: Spec, day: number) => map(filter(seasons ?? [], ({ closes }) => closes === day), "pair");
export const openingAt = ({ seasons }: Spec, day: number) => map(filter(seasons ?? [], ({ opens }) => opens === day), "pair");

/** Three stars: no mistakes and the shortest voyage; two: at most one mistake and close to it. */
export const starsFor = (mistakes: number, days: number, par: number): 1 | 2 | 3 =>
  match({ isClean: mistakes === 0, isShort: days <= par, isNear: days <= par + 2, isFew: mistakes <= 1 })
    .with({ isClean: true, isShort: true }, () => 3 as const)
    .with({ isFew: true, isNear: true }, () => 2 as const)
    .otherwise(() => 1 as const);
