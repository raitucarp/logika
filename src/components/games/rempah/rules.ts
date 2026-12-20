import { constant, filter, find, flatMap, last, map, some, uniqBy } from "lodash-es";
import { P, match } from "ts-pattern";
import type { Pair, SeasonSpecification, Specification } from "./types";

/**
 * Pure rules of the harbour net. The harbours are V, the lanes are E ⊆ V²:
 * ⟨a, b⟩ ∈ E is a lane from a to b; it says nothing about b to a.
 */

export const pairKey = ([first, second]: Pair) => `${first}>${second}`;
export const samePair = (pair: Pair, otherPair: Pair) => pair[0] === otherPair[0] && pair[1] === otherPair[1];
export const hasPair = (list: Pair[], pair: Pair) => {
  const isWantedPair = (candidatePair: Pair) => samePair(candidatePair, pair);
  return some(list, isWantedPair);
};
export const flip = ([first, second]: Pair): Pair => [second, first];
export const isLoop = ([first, second]: Pair) => first === second;

export const seasonOf = ({ seasons }: Specification, pair: Pair): SeasonSpecification | undefined => {
  const isSeasonOfPair = (season: SeasonSpecification) => samePair(season.pair, pair);
  return find(seasons ?? [], isSeasonOfPair);
};

/** The monsoon has already closed the lane on this day. */
export const closedOn = (specification: Specification, pair: Pair, day: number) => {
  const closes = seasonOf(specification, pair)?.closes;
  return closes !== undefined && day >= closes;
};

/** The lane is still waiting for its season on this day. */
export const waitingOn = (specification: Specification, pair: Pair, day: number) => {
  const opens = seasonOf(specification, pair)?.opens;
  return opens !== undefined && day < opens;
};

/** A ship leaving on `day` may sail ⟨a, b⟩. */
export const openOn = (specification: Specification, pair: Pair, day: number) =>
  hasPair(specification.lanes, pair) && !closedOn(specification, pair, day) && !waitingOn(specification, pair, day);

/** The lane can still be sailed on `day` or later. */
export const usableFrom = (specification: Specification, pair: Pair, day: number) =>
  hasPair(specification.lanes, pair) && !closedOn(specification, pair, day);

const readPathEnd = (path: string[]) => last(path) ?? "";

/**
 * Shortest route from `from` to `to` along lanes still usable from `day`
 * (breadth first): the harbours visited, `[from]` when they coincide, null
 * when no path follows the arrows.
 */
export function pathBetween(specification: Specification, from: string, to: string, day: number): string[] | null {
  const step = (frontier: string[][], seen: Set<string>): string[] | null => {
    const reachesTarget = (path: string[]) => last(path) === to;
    const hit = find(frontier, reachesTarget);
    if (hit) return hit;
    const extendPath = (path: string[]) => {
      const isUsableNextLane = ([first, second]: Pair) =>
        first === last(path) && !seen.has(second) && usableFrom(specification, [first, second], day);
      const appendNeighbor = ([, neighbor]: Pair) => [...path, neighbor];
      return map(filter(specification.lanes, isUsableNextLane), appendNeighbor);
    };
    const next = uniqBy(flatMap(frontier, extendPath), last);
    return next.length ? step(next, new Set([...seen, ...map(next, readPathEnd)])) : null;
  };
  return step([[from]], new Set([from]));
}

export const reaches = (specification: Specification, from: string, to: string, day: number) =>
  pathBetween(specification, from, to, day) !== null;

/** Why a harbour cannot be sailed to right now, or null when the lane is open. */
export type SailBlock = "noLane" | "reverse" | "closed" | "notYet" | "loopNone";

const whenLoop = () => "loopNone" as const;
const whenBack = () => "reverse" as const;
const whenWithIsLane = () => "noLane" as const;

export function blockOf(specification: Specification, at: string, to: string, day: number): SailBlock | null {
  const { lanes } = specification;
  const pair: Pair = [at, to];
  const whenLane = () => (closedOn(specification, pair, day) ? ("closed" as const) : ("notYet" as const));
  return match({
    isOpen: openOn(specification, pair, day),
    isLane: hasPair(lanes, pair),
    isBack: hasPair(lanes, flip(pair)),
    isLoop: isLoop(pair),
  })
    .with({ isOpen: true }, constant(null))
    .with({ isLane: true }, whenLane)
    .with({ isLoop: true }, whenLoop)
    .with({ isBack: true }, whenBack)
    .with({ isLane: P.boolean }, whenWithIsLane)
    .exhaustive();
}

/** Lanes whose season changes when the day becomes `day`. */
export const closingAt = ({ seasons }: Specification, day: number) => {
  const isClosesOfDay = ({ closes }: SeasonSpecification) => closes === day;
  return map(filter(seasons ?? [], isClosesOfDay), "pair");
};
export const openingAt = ({ seasons }: Specification, day: number) => {
  const isOpensOfDay = ({ opens }: SeasonSpecification) => opens === day;
  return map(filter(seasons ?? [], isOpensOfDay), "pair");
};

const whenCleanAndShort = () => 3 as const;
const whenFewAndNear = () => 2 as const;
const otherwiseOneStar = () => 1 as const;

/** Three stars: no mistakes and the shortest voyage; two: at most one mistake and close to it. */
export const starsFor = (mistakes: number, days: number, parent: number): 1 | 2 | 3 =>
  match({ isClean: mistakes === 0, isShort: days <= parent, isNear: days <= parent + 2, isFew: mistakes <= 1 })
    .with({ isClean: true, isShort: true }, whenCleanAndShort)
    .with({ isFew: true, isNear: true }, whenFewAndNear)
    .otherwise(otherwiseOneStar);
