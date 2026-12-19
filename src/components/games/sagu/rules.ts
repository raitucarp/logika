import { difference, every, find, flatMap, has, includes, keyBy, keys, map, range, reduce, reverse, uniq, values } from "lodash-es";
import { match } from "ts-pattern";
import type { MakeOrder, Need, Order, Spec, StationSpec } from "./types";

/**
 * Pure rules of the sago line. A station is a function; a line (a route of
 * stations, in the order a batch visits them) is their composition. A batch
 * jams at the first station whose daerah asal does not hold it: there the
 * composition is not defined. Orders are written as compositions, g ∘ f
 * meaning f first, so a chain is applied right to left.
 */

export type Stations = Record<string, StationSpec>;

export const stationsOf = ({ stations }: Spec): Stations => keyBy(stations, "id");

export const isNumber = (v: string) => /^\d+$/.test(v);

export const inDomain = ({ arith, map }: StationSpec, v: string) => (arith ? isNumber(v) : has(map ?? {}, v));

/** The value a station gives, or null outside its daerah asal. */
export const applyStation = (station: StationSpec, v: string): string | null => {
  if (!inDomain(station, v)) return null;
  const { arith, map: stationMap = {} } = station;
  return arith ? String(Number(v) * arith.mul + arith.add) : (stationMap[v] ?? null);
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
  return reduce(
    route,
    (acc: RunResult, id) => {
      if (acc.jam || acc.value === null) return acc;
      const station = stations[id];
      const to = station ? applyStation(station, acc.value) : null;
      return { value: to, jam: to === null ? id : null, steps: [...acc.steps, { station: id, from: acc.value, to }] };
    },
    { value: x, jam: null, steps: [] }
  );
}

/** The route of a composition: g ∘ f visits f first. */
export const routeOf = (chain: string[]) => reverse([...chain]);

/** The value of a make order's composition on its batch (null: not defined, the order must be refused). */
export const wantOf = (stations: Stations, { chain, from }: MakeOrder) => runRoute(stations, routeOf(chain), from).value;

export const codomainOf = ({ codomain, map }: StationSpec) => codomain ?? uniq(values(map ?? {}));

/** No two arguments share a value. */
export const isInjective = ({ arith, map }: StationSpec) => (arith ? arith.mul !== 0 : uniq(values(map ?? {})).length === keys(map ?? {}).length);

/** Every member of the daerah kawan is reached. */
export const isSurjective = (station: StationSpec) => every(codomainOf(station), (c) => includes(values(station.map ?? {}), c));

/** Does a run over all batches keep the need: nothing merged, every pot reached, or both? */
export const needMet = (need: Need, outs: (string | null)[], pots: string[]) => {
  const isSeparate = uniq(outs).length === outs.length;
  const isCovering = difference(pots, outs).length === 0;
  return match(need)
    .with("separate", () => isSeparate)
    .with("cover", () => isCovering)
    .with("both", () => isSeparate && isCovering)
    .exhaustive();
};

export interface LineOutcome {
  readonly outs: (string | null)[];
  readonly jam: string | null;
  readonly isOk: boolean;
}

/** Sends every batch of a line order through a route and judges the pots. */
export function lineOutcome(stations: Stations, route: string[], from: string[], need: Need, pots: string[]): LineOutcome {
  const runs = map(from, (x) => runRoute(stations, route, x));
  const jam = find(runs, ({ jam }) => jam !== null)?.jam ?? null;
  const outs = map(runs, "value");
  const hasLanded = every(outs, (out) => out !== null && includes(pots, out));
  return { outs, jam, isOk: !jam && hasLanded && needMet(need, outs, pots) };
}

/** Every route of 1 to `most` stations. */
export function allRoutes(ids: string[], most: number): string[][] {
  const grow = (rs: string[][]) => flatMap(rs, (r) => map(ids, (id) => [...r, id]));
  return flatMap(range(1, most + 1), (n) => reduce(range(n), (rs: string[][]) => grow(rs), [[]]));
}

/** Can the order be fulfilled at all? If not, refusing it is right. */
export const feasible = (spec: Spec, order: Order) => {
  const stations = stationsOf(spec);
  return match(order)
    .with({ kind: "make" }, (makeOrder) => wantOf(stations, makeOrder) !== null)
    .with({ kind: "line" }, ({ from, need }) =>
      allRoutes(map(spec.stations, "id"), spec.maxRoute ?? 3).some((allRoute) => lineOutcome(stations, allRoute, from, need, spec.pots ?? []).isOk)
    )
    .with({ kind: "claim" }, () => true)
    .exhaustive();
};

/** The truth a claim order asks about: does its laid line keep the need? */
export const claimTruth = (spec: Spec, { chain, from, need }: Extract<Order, { readonly kind: "claim" }>) =>
  lineOutcome(stationsOf(spec), routeOf(chain), from, need, spec.pots ?? []).isOk;

export const starsFor = (penalty: number, [s3, s2]: [number, number] = [0, 2]): 1 | 2 | 3 => match(penalty)
  .returnType<1 | 2 | 3>()
  .when(() => penalty <= s3, () => 3)
  .when(() => penalty <= s2, () => 2)
  .otherwise(() => 1);
