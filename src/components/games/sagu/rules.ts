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

export const stationsOf = (spec: Spec): Stations => keyBy(spec.stations, "id");

export const isNumber = (v: string) => /^\d+$/.test(v);

export const inDomain = (st: StationSpec, v: string) => (st.arith ? isNumber(v) : has(st.map ?? {}, v));

/** The value a station gives, or null outside its daerah asal. */
export const applyStation = (st: StationSpec, v: string): string | null =>
  !inDomain(st, v) ? null : st.arith ? String(Number(v) * st.arith.mul + st.arith.add) : ((st.map ?? {})[v] ?? null);

export interface Step {
  station: string;
  from: string;
  to: string | null;
}

export interface RunResult {
  value: string | null;
  /** The station where the batch jammed (null when it went through). */
  jam: string | null;
  steps: Step[];
}

/** Sends one value through the stations of a route, in order. */
export function runRoute(stations: Stations, route: string[], x: string): RunResult {
  return reduce(
    route,
    (acc: RunResult, id) => {
      if (acc.jam || acc.value === null) return acc;
      const st = stations[id];
      const to = st ? applyStation(st, acc.value) : null;
      return { value: to, jam: to === null ? id : null, steps: [...acc.steps, { station: id, from: acc.value, to }] };
    },
    { value: x, jam: null, steps: [] }
  );
}

/** The route of a composition: g ∘ f visits f first. */
export const routeOf = (chain: string[]) => reverse([...chain]);

/** The value of a make order's composition on its batch (null: not defined, the order must be refused). */
export const wantOf = (stations: Stations, o: MakeOrder) => runRoute(stations, routeOf(o.chain), o.from).value;

export const codomainOf = (st: StationSpec) => st.codomain ?? uniq(values(st.map ?? {}));

/** No two arguments share a value. */
export const isInjective = (st: StationSpec) => (st.arith ? st.arith.mul !== 0 : uniq(values(st.map ?? {})).length === keys(st.map ?? {}).length);

/** Every member of the daerah kawan is reached. */
export const isSurjective = (st: StationSpec) => every(codomainOf(st), (c) => includes(values(st.map ?? {}), c));

/** Does a run over all batches keep the need: nothing merged, every pot reached, or both? */
export const needMet = (need: Need, outs: (string | null)[], pots: string[]) => {
  const separate = uniq(outs).length === outs.length;
  const cover = difference(pots, outs).length === 0;
  return match(need)
    .with("separate", () => separate)
    .with("cover", () => cover)
    .with("both", () => separate && cover)
    .exhaustive();
};

export interface LineOutcome {
  outs: (string | null)[];
  jam: string | null;
  ok: boolean;
}

/** Sends every batch of a line order through a route and judges the pots. */
export function lineOutcome(stations: Stations, route: string[], from: string[], need: Need, pots: string[]): LineOutcome {
  const runs = map(from, (x) => runRoute(stations, route, x));
  const jam = find(runs, (r) => r.jam !== null)?.jam ?? null;
  const outs = map(runs, "value");
  const landed = every(outs, (v) => v !== null && includes(pots, v));
  return { outs, jam, ok: !jam && landed && needMet(need, outs, pots) };
}

/** Every route of 1 to `most` stations. */
export function allRoutes(ids: string[], most: number): string[][] {
  const grow = (rs: string[][]) => flatMap(rs, (r) => map(ids, (id) => [...r, id]));
  return flatMap(range(1, most + 1), (n) => reduce(range(n), (rs: string[][]) => grow(rs), [[]]));
}

/** Can the order be fulfilled at all? If not, refusing it is right. */
export const feasible = (spec: Spec, o: Order) => {
  const stations = stationsOf(spec);
  return match(o)
    .with({ kind: "make" }, (m) => wantOf(stations, m) !== null)
    .with({ kind: "line" }, (l) =>
      allRoutes(map(spec.stations, "id"), spec.maxRoute ?? 3).some((r) => lineOutcome(stations, r, l.from, l.need, spec.pots ?? []).ok)
    )
    .with({ kind: "claim" }, () => true)
    .exhaustive();
};

/** The truth a claim order asks about: does its laid line keep the need? */
export const claimTruth = (spec: Spec, o: Extract<Order, { kind: "claim" }>) =>
  lineOutcome(stationsOf(spec), routeOf(o.chain), o.from, o.need, spec.pots ?? []).ok;

export const starsFor = (penalty: number, [s3, s2]: [number, number] = [0, 2]): 1 | 2 | 3 => (penalty <= s3 ? 3 : penalty <= s2 ? 2 : 1);
