import { constant, filter, find, flatMap, isEmpty, map, reduce, without } from "lodash-es";
import { match } from "ts-pattern";
import type { ChainLineStation } from "@/data/schema/chains-lab";

/** One leg of the trip: the station, what went in and what came out. */
export interface LineLeg {
  readonly station: string;
  readonly from: string;
  readonly to: string;
}

/** The value of one station on one state (a station is a function S → S; a missing arrow keeps the state). */
export const stationValue = (station: ChainLineStation | undefined, state: string) =>
  find(station?.map ?? [], { from: state })?.to ?? state;

/** Walks `start` through the stations in the given order: the composite last ∘ … ∘ first. */
export function runLine(order: string[], stations: ChainLineStation[], start: string) {
  const appendLeg = (accumulator: LineLeg[], id: string) => {
    const from = accumulator.length === 0 ? start : accumulator[accumulator.length - 1].to;
    return [...accumulator, { station: id, from, to: stationValue(find(stations, { id }), from) }];
  };
  const legs = reduce(order, appendLeg, []);
  return { legs, result: legs.length === 0 ? start : legs[legs.length - 1].to };
}

/** Every ordering of the ids. */
export const permutations = (ids: string[]): string[][] => {
  const listOrdersFrom = (id: string) => {
    const prependStation = (rest: string[]) => [id, ...rest];
    return map(permutations(without(ids, id)), prependStation);
  };
  return isEmpty(ids) ? [[]] : flatMap(ids, listOrdersFrom);
};

/** How many orderings of all stations turn `start` into `goal`. */
export function goalCount(stations: ChainLineStation[], start: string, goal: string) {
  const all = permutations(map(stations, "id"));
  const isResultOfGoal = (ordering: string[]) => runLine(ordering, stations, start).result === goal;
  return { n: all.length, k: filter(all, isResultOfGoal).length };
}

/** Swaps two stations of the order. */
export const swapIds = (order: string[], first: string, second: string) => {
  const createSwapId = (id: string) =>
    match(id).with(first, constant(second)).with(second, constant(first)).otherwise(constant(id));
  return map(order, createSwapId);
};

/** KaTeX of the composite in the source's notation: the station applied first sits rightmost. */
export const compositeTex = (order: string[], stations: ChainLineStation[]) => {
  const readStationLetter = (id: string) => find(stations, { id })?.letter ?? id;
  return map([...order].reverse(), readStationLetter).join(" \\circ ");
};

/** KaTeX of a state written as a word, e.g. `\text{papeda}`. */
export const stateTex = (id: string) => `\\text{${id}}`;
