import { filter, find, flatMap, last, map, some, uniqBy } from "lodash-es";
import { P, match } from "ts-pattern";
import type { Pair, SeasonSpec, Spec } from "./types";

/**
 * Pure rules of the harbour net. The harbours are V, the lanes are E ⊆ V²:
 * ⟨a, b⟩ ∈ E is a lane from a to b; it says nothing about b to a.
 */

export const pairKey = ([a, b]: Pair) => `${a}>${b}`;
export const samePair = (p: Pair, q: Pair) => p[0] === q[0] && p[1] === q[1];
export const hasPair = (list: Pair[], p: Pair) => some(list, (q) => samePair(q, p));
export const flip = ([a, b]: Pair): Pair => [b, a];
export const isLoop = ([a, b]: Pair) => a === b;

export const seasonOf = (spec: Spec, p: Pair): SeasonSpec | undefined => find(spec.seasons ?? [], (s) => samePair(s.pair, p));

/** The monsoon has already closed the lane on this day. */
export const closedOn = (spec: Spec, p: Pair, day: number) => {
  const closes = seasonOf(spec, p)?.closes;
  return closes !== undefined && day >= closes;
};

/** The lane is still waiting for its season on this day. */
export const waitingOn = (spec: Spec, p: Pair, day: number) => {
  const opens = seasonOf(spec, p)?.opens;
  return opens !== undefined && day < opens;
};

/** A ship leaving on `day` may sail ⟨a, b⟩. */
export const openOn = (spec: Spec, p: Pair, day: number) => hasPair(spec.lanes, p) && !closedOn(spec, p, day) && !waitingOn(spec, p, day);

/** The lane can still be sailed on `day` or later. */
export const usableFrom = (spec: Spec, p: Pair, day: number) => hasPair(spec.lanes, p) && !closedOn(spec, p, day);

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
  const p: Pair = [at, to];
  return match({ open: openOn(spec, p, day), lane: hasPair(spec.lanes, p), back: hasPair(spec.lanes, flip(p)), loop: isLoop(p) })
    .with({ open: true }, () => null)
    .with({ lane: true }, () => (closedOn(spec, p, day) ? ("closed" as const) : ("notYet" as const)))
    .with({ loop: true }, () => "loopNone" as const)
    .with({ back: true }, () => "reverse" as const)
    .with({ lane: P.boolean }, () => "noLane" as const)
    .exhaustive();
}

/** Lanes whose season changes when the day becomes `day`. */
export const closingAt = (spec: Spec, day: number) => map(filter(spec.seasons ?? [], (s) => s.closes === day), "pair");
export const openingAt = (spec: Spec, day: number) => map(filter(spec.seasons ?? [], (s) => s.opens === day), "pair");

/** Three stars: no mistakes and the shortest voyage; two: at most one mistake and close to it. */
export const starsFor = (mistakes: number, days: number, par: number): 1 | 2 | 3 =>
  match({ clean: mistakes === 0, short: days <= par, near: days <= par + 2, few: mistakes <= 1 })
    .with({ clean: true, short: true }, () => 3 as const)
    .with({ few: true, near: true }, () => 2 as const)
    .otherwise(() => 1 as const);
