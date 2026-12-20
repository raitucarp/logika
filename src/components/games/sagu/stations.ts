import { has, keyBy, reduce, reverse } from "lodash-es";
import type { Specification, StationSpecification } from "./types";

/**
 * Pure rules of the sago line. A station is a function; a line (a route of
 * stations, in the order a batch visits them) is their composition. A batch
 * jams at the first station whose daerah asal does not hold it: there the
 * composition is not defined. Orders are written as compositions, g ∘ f
 * meaning f first, so a chain is applied right to left.
 */
export type Stations = Record<string, StationSpecification>;

export const stationsOf = ({ stations }: Specification): Stations => keyBy(stations, "id");

export const isNumber = (text: string) => /^\d+$/.test(text);

export const inDomain = ({ arithmetic, map }: StationSpecification, input: string) =>
  arithmetic ? isNumber(input) : has(map ?? {}, input);

/** The value a station gives, or null outside its daerah asal. */
export const applyStation = (station: StationSpecification, input: string): string | null => {
  if (!inDomain(station, input)) return null;
  const { arithmetic, map: stationMap = {} } = station;
  return arithmetic ? String(Number(input) * arithmetic.multiplier + arithmetic.add) : (stationMap[input] ?? null);
};

export interface Step {
  readonly station: string;
  readonly from: string;
  readonly to: string | null;
}

export interface RunResult {
  readonly value: string | null;
  /** The station where the batch jammed (null when it went through). */
  readonly jam: string | null;
  readonly steps: Step[];
}

/** Sends one value through the stations of a route, in order. */
export function runRoute(stations: Stations, route: string[], x: string): RunResult {
  const accumulateRun = (accumulator: RunResult, id: string) => {
    if (accumulator.jam || accumulator.value === null) return accumulator;
    const station = stations[id];
    const to = station ? applyStation(station, accumulator.value) : null;
    return {
      value: to,
      jam: to === null ? id : null,
      steps: [...accumulator.steps, { station: id, from: accumulator.value, to }],
    };
  };
  return reduce(route, accumulateRun, { value: x, jam: null, steps: [] });
}

/** The route of a composition: g ∘ f visits f first. */
export const routeOf = (chain: string[]) => reverse([...chain]);
