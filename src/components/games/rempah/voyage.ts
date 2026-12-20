import { filter, find, includes, range, some, uniq } from "lodash-es";
import { match } from "ts-pattern";
import { pathBetween, reaches } from "./rules";
import type { Goods, HarbourSpecification, Specification } from "./types";

/** Pure voyage rules: arriving, sailing, reporting and how a voyage ends. */

export interface Voyage {
  readonly at: string;
  readonly day: number;
  readonly water: number;
  readonly cargo: Goods[];
  /** Orders delivered or rightly reported. */
  readonly done: number[];
}

export const harbourOf = ({ harbours }: Specification, id: string): HarbourSpecification | undefined => {
  const isWantedHarbour = (harbour: HarbourSpecification) => harbour.id === id;
  return find(harbours, isWantedHarbour);
};
export const producersOf = ({ harbours }: Specification, goods: Goods) => {
  const producesGoods = (harbour: HarbourSpecification) => harbour.goods === goods;
  return filter(harbours, producesGoods);
};

export const pending = ({ orders }: Specification, { done }: Voyage) => {
  const isPendingOrder = (index: number) => !includes(done, index);
  return filter(range(orders.length), isPendingOrder);
};
/** Pending orders a route can still fulfil (the unreachable ones only wait to be reported). */
export const deliverable = (specification: Specification, voyage: Voyage) => {
  const isNotUnreachable = (index: number) => !specification.orders[index].unreachable;
  return filter(pending(specification, voyage), isNotUnreachable);
};

export interface Arrival {
  readonly voyage: Voyage;
  readonly loaded: Goods[];
  readonly delivered: number[];
  readonly isRefilled: boolean;
}

/** Arriving at `v.at`: a spring refills the barrels, ready and wanted spice is loaded, matching orders are delivered. */
export function arrive(specification: Specification, voyage: Voyage): Arrival {
  const { at, day, done } = voyage;
  const { orders, water } = specification;
  const harbour = harbourOf(specification, at);
  const goods = harbour?.goods;
  const ordersGoods = (index: number) => orders[index].goods === goods;
  const isWanted =
    !!goods &&
    (harbour?.ready ?? 0) <= day &&
    !includes(voyage.cargo, goods) &&
    some(deliverable(specification, voyage), ordersGoods);
  const loaded = isWanted && goods ? [goods] : [];
  const cargo = uniq([...voyage.cargo, ...loaded]);
  const isDeliveredHere = (index: number) => orders[index].to === at && includes(cargo, orders[index].goods);
  const delivered = filter(deliverable(specification, voyage), isDeliveredHere);
  const isRefilled = !!harbour?.spring && voyage.water < water;
  return {
    voyage: { ...voyage, water: harbour?.spring ? water : voyage.water, cargo, done: [...done, ...delivered] },
    loaded,
    delivered,
    isRefilled,
  };
}

export const startVoyage = (specification: Specification): Arrival =>
  arrive(specification, { at: specification.start, day: 0, water: specification.water, cargo: [], done: [] });

/** One day along the lane ⟨v.at, to⟩ (a circuit when to = v.at), then arrival. */
export const sail = (specification: Specification, voyage: Voyage, to: string): Arrival =>
  arrive(specification, { ...voyage, at: to, day: voyage.day + 1, water: voyage.water - 1 });

/**
 * The route that still fulfils order `i` from the ship's harbour (fetching
 * the spice first when it is not aboard), or null when none follows the arrows.
 */
export function routeFor(specification: Specification, voyage: Voyage, index: number): string[] | null {
  const { at, day } = voyage;
  const order = specification.orders[index];
  if (includes(voyage.cargo, order.goods)) return pathBetween(specification, at, order.to, day);
  const isReachableProducer = ({ id }: HarbourSpecification) =>
    reaches(specification, at, id, day) && reaches(specification, id, order.to, day);
  const via = find(producersOf(specification, order.goods), isReachableProducer);
  const first = via ? pathBetween(specification, at, via.id, day) : null;
  const second = via ? pathBetween(specification, via.id, order.to, day) : null;
  return first && second ? [...first, ...second.slice(1)] : null;
}

export type Status =
  | { readonly kind: "play" }
  | { readonly kind: "won" }
  | { readonly kind: "late" }
  | { readonly kind: "dry" }
  | { readonly kind: "stuck"; readonly order: number };

const whenWon = (): Status => ({ kind: "won" });
const whenLate = (): Status => ({ kind: "late" });
const whenDry = (): Status => ({ kind: "dry" });
const otherwisePlaying = (): Status => ({ kind: "play" });

/** Won when every order is settled; lost when an order became impossible, the deadline passed or the barrels ran dry. */
export function statusOf(specification: Specification, voyage: Voyage): Status {
  const { day, water } = voyage;
  const open = deliverable(specification, voyage);
  const isMissingRouteFor = (index: number) => routeFor(specification, voyage, index) === null;
  const stuck = find(open, isMissingRouteFor);
  const whenStuck = (): Status => ({ kind: "stuck", order: stuck ?? 0 });
  return match({
    isWon: pending(specification, voyage).length === 0,
    isStuck: stuck !== undefined,
    isLate: open.length > 0 && day >= specification.deadline,
    isDry: open.length > 0 && water <= 0,
  })
    .with({ isWon: true }, whenWon)
    .with({ isStuck: true }, whenStuck)
    .with({ isLate: true }, whenLate)
    .with({ isDry: true }, whenDry)
    .otherwise(otherwisePlaying);
}
