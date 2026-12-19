import { filter, find, includes, range, some, uniq } from "lodash-es";
import { match } from "ts-pattern";
import { pathBetween, reaches } from "./rules";
import type { Goods, HarbourSpec, Spec } from "./types";

/** Pure voyage rules: arriving, sailing, reporting and how a voyage ends. */

export interface Voyage {
  readonly at: string;
  readonly day: number;
  readonly water: number;
  readonly cargo: Goods[];
  /** Orders delivered or rightly reported. */
  readonly done: number[];
}

export const harbourOf = ({ harbours }: Spec, id: string): HarbourSpec | undefined => find(harbours, (harbour) => harbour.id === id);
export const producersOf = ({ harbours }: Spec, goods: Goods) => filter(harbours, (harbour) => harbour.goods === goods);

export const pending = ({ orders }: Spec, { done }: Voyage) => filter(range(orders.length), (index) => !includes(done, index));
/** Pending orders a route can still fulfil (the unreachable ones only wait to be reported). */
export const deliverable = (spec: Spec, voyage: Voyage) => filter(pending(spec, voyage), (index) => !spec.orders[index].unreachable);

export interface Arrival {
  readonly v: Voyage;
  readonly loaded: Goods[];
  readonly delivered: number[];
  readonly isRefilled: boolean;
}

/** Arriving at `v.at`: a spring refills the barrels, ready and wanted spice is loaded, matching orders are delivered. */
export function arrive(spec: Spec, voyage: Voyage): Arrival {
  const { at, day, done } = voyage;
  const { orders, water } = spec;
  const harbour = harbourOf(spec, at);
  const goods = harbour?.goods;
  const isWanted = !!goods && (harbour?.ready ?? 0) <= day && !includes(voyage.cargo, goods) && some(deliverable(spec, voyage), (index) => orders[index].goods === goods);
  const loaded = isWanted && goods ? [goods] : [];
  const cargo = uniq([...voyage.cargo, ...loaded]);
  const delivered = filter(deliverable(spec, voyage), (index) => orders[index].to === at && includes(cargo, orders[index].goods));
  const isRefilled = !!harbour?.spring && voyage.water < water;
  return { v: { ...voyage, water: harbour?.spring ? water : voyage.water, cargo, done: [...done, ...delivered] }, loaded, delivered, isRefilled };
}

export const startVoyage = (spec: Spec): Arrival => arrive(spec, { at: spec.start, day: 0, water: spec.water, cargo: [], done: [] });

/** One day along the lane ⟨v.at, to⟩ (a circuit when to = v.at), then arrival. */
export const sail = (spec: Spec, voyage: Voyage, to: string): Arrival => arrive(spec, { ...voyage, at: to, day: voyage.day + 1, water: voyage.water - 1 });

/**
 * The route that still fulfils order `i` from the ship's harbour (fetching
 * the spice first when it is not aboard), or null when none follows the arrows.
 */
export function routeFor(spec: Spec, voyage: Voyage, index: number): string[] | null {
  const { at, day } = voyage;
  const order = spec.orders[index];
  if (includes(voyage.cargo, order.goods)) return pathBetween(spec, at, order.to, day);
  const via = find(producersOf(spec, order.goods), ({ id }) => reaches(spec, at, id, day) && reaches(spec, id, order.to, day));
  const first = via ? pathBetween(spec, at, via.id, day) : null;
  const second = via ? pathBetween(spec, via.id, order.to, day) : null;
  return first && second ? [...first, ...second.slice(1)] : null;
}

export type Status = { readonly kind: "play" } | { readonly kind: "won" } | { readonly kind: "late" } | { readonly kind: "dry" } | { readonly kind: "stuck"; readonly order: number };

/** Won when every order is settled; lost when an order became impossible, the deadline passed or the barrels ran dry. */
export function statusOf(spec: Spec, voyage: Voyage): Status {
  const { day, water } = voyage;
  const open = deliverable(spec, voyage);
  const stuck = find(open, (index) => routeFor(spec, voyage, index) === null);
  return match({ isWon: pending(spec, voyage).length === 0, isStuck: stuck !== undefined, isLate: open.length > 0 && day >= spec.deadline, isDry: open.length > 0 && water <= 0 })
    .with({ isWon: true }, (): Status => ({ kind: "won" }))
    .with({ isStuck: true }, (): Status => ({ kind: "stuck", order: stuck ?? 0 }))
    .with({ isLate: true }, (): Status => ({ kind: "late" }))
    .with({ isDry: true }, (): Status => ({ kind: "dry" }))
    .otherwise((): Status => ({ kind: "play" }));
}
