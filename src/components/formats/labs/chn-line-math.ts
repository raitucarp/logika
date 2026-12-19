import { filter, find, flatMap, isEmpty, map, reduce, without } from "lodash-es";
import { match } from "ts-pattern";
import type { ChnLineStation } from "@/data/schema/chains-lab";

/** One leg of the trip: the station, what went in and what came out. */
export interface LineLeg {
  readonly station: string;
  readonly from: string;
  readonly to: string;
}

/** The value of one station on one state (a station is a function S → S; a missing arrow keeps the state). */
export const stationValue = (station: ChnLineStation | undefined, state: string) =>
  find(station?.map ?? [], { from: state })?.to ?? state;

/** Walks `start` through the stations in the given order: the composite last ∘ … ∘ first. */
export function runLine(order: string[], stations: ChnLineStation[], start: string) {
  const legs = reduce(
    order,
    (acc: LineLeg[], id) => {
      const from = acc.length === 0 ? start : acc[acc.length - 1].to;
      return [...acc, { station: id, from, to: stationValue(find(stations, { id }), from) }];
    },
    []
  );
  return { legs, result: legs.length === 0 ? start : legs[legs.length - 1].to };
}

/** Every ordering of the ids. */
export const permutations = (ids: string[]): string[][] =>
  isEmpty(ids) ? [[]] : flatMap(ids, (id) => map(permutations(without(ids, id)), (rest) => [id, ...rest]));

/** How many orderings of all stations turn `start` into `goal`. */
export function goalCount(stations: ChnLineStation[], start: string, goal: string) {
  const all = permutations(map(stations, "id"));
  return { n: all.length, k: filter(all, (o) => runLine(o, stations, start).result === goal).length };
}

/** Swaps two stations of the order. */
export const swapIds = (order: string[], a: string, b: string) =>
  map(order, (id) => match(id).with(a, () => b).with(b, () => a).otherwise(() => id));

/** KaTeX of the composite in the source's notation: the station applied first sits rightmost. */
export const compositeTex = (order: string[], stations: ChnLineStation[]) =>
  map([...order].reverse(), (id) => find(stations, { id })?.letter ?? id).join(" \\circ ");

/** KaTeX of a state written as a word, e.g. `\text{papeda}`. */
export const stateTex = (id: string) => `\\text{${id}}`;
