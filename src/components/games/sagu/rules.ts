import {
  constant,
  difference,
  every,
  find,
  flatMap,
  includes,
  keys,
  map,
  range,
  reduce,
  uniq,
  values,
} from "lodash-es";
import { match } from "ts-pattern";
import type { MakeOrder, Need, Order, Specification, StationSpecification, LineOrder } from "./types";
import { routeOf, RunResult, runRoute, Stations, stationsOf } from "./stations";

/** The value of a make order's composition on its batch (null: not defined, the order must be refused). */
export const wantOf = (stations: Stations, { chain, from }: MakeOrder) =>
  runRoute(stations, routeOf(chain), from).value;

export const codomainOf = ({ codomain, map }: StationSpecification) => codomain ?? uniq(values(map ?? {}));

/** No two arguments share a value. */
export const isInjective = ({ arithmetic, map }: StationSpecification) =>
  arithmetic ? arithmetic.multiplier !== 0 : uniq(values(map ?? {})).length === keys(map ?? {}).length;

/** Every member of the daerah kawan is reached. */
export const isSurjective = (station: StationSpecification) => {
  const isInValues = (codomainMember: string) => includes(values(station.map ?? {}), codomainMember);
  return every(codomainOf(station), isInValues);
};

/** Does a run over all batches keep the need: nothing merged, every pot reached, or both? */
export const needMet = (need: Need, outs: (string | null)[], pots: string[]) => {
  const isSeparate = uniq(outs).length === outs.length;
  const isCovering = difference(pots, outs).length === 0;
  return match(need)
    .with("separate", constant(isSeparate))
    .with("cover", constant(isCovering))
    .with("both", constant(isSeparate && isCovering))
    .exhaustive();
};

export interface LineOutcome {
  readonly outs: (string | null)[];
  readonly jam: string | null;
  readonly isOk: boolean;
}

const hasJam = ({ jam }: RunResult) => jam !== null;

/** Sends every batch of a line order through a route and judges the pots. */
export function lineOutcome(
  stations: Stations,
  route: string[],
  from: string[],
  need: Need,
  pots: string[]
): LineOutcome {
  const runBatch = (x: string) => runRoute(stations, route, x);
  const runs = map(from, runBatch);
  const jam = find(runs, hasJam)?.jam ?? null;
  const outs = map(runs, "value");
  const landsInPot = (out: string | null) => out !== null && includes(pots, out);
  const hasLanded = every(outs, landsInPot);
  return { outs, jam, isOk: !jam && hasLanded && needMet(need, outs, pots) };
}

/** Every route of 1 to `most` stations. */
export function allRoutes(ids: string[], most: number): string[][] {
  const grow = (firstSecond: string[][]) => {
    const extendRoute = (route: string[]) => {
      const appendStation = (id: string) => [...route, id];
      return map(ids, appendStation);
    };
    return flatMap(firstSecond, extendRoute);
  };
  const createAllRoute = (index: number) => {
    const accumulateRoutes = (routes: string[][]) => grow(routes);
    return reduce(range(index), accumulateRoutes, [[]]);
  };
  return flatMap(range(1, most + 1), createAllRoute);
}

/** Can the order be fulfilled at all? If not, refusing it is right. */
export const feasible = (specification: Specification, order: Order) => {
  const stations = stationsOf(specification);
  const whenMake = (makeOrder: MakeOrder) => wantOf(stations, makeOrder) !== null;
  const whenLine = ({ from, need }: LineOrder) => {
    const checkOk = (allRoute: string[]) => lineOutcome(stations, allRoute, from, need, specification.pots ?? []).isOk;
    return allRoutes(map(specification.stations, "id"), specification.maxRoute ?? 3).some(checkOk);
  };
  return match(order)
    .with({ kind: "make" }, whenMake)
    .with({ kind: "line" }, whenLine)
    .with({ kind: "claim" }, constant(true))
    .exhaustive();
};

interface ClaimTruthInput {
  readonly kind: "claim";
}

/** The truth a claim order asks about: does its laid line keep the need? */
export const claimTruth = (specification: Specification, { chain, from, need }: Extract<Order, ClaimTruthInput>) =>
  lineOutcome(stationsOf(specification), routeOf(chain), from, need, specification.pots ?? []).isOk;

export const starsFor = (penalty: number, [threeStarLimit, twoStarLimit]: [number, number] = [0, 2]): 1 | 2 | 3 =>
  match(penalty)
    .returnType<1 | 2 | 3>()
    .when(constant(penalty <= threeStarLimit), constant(3))
    .when(constant(penalty <= twoStarLimit), constant(2))
    .otherwise(constant(1));
