import { filter, find, includes, range, some, uniq } from "lodash-es";
import { match } from "ts-pattern";
import { pathBetween, reaches } from "./rules";
import type { Goods, HarbourSpec, Spec } from "./types";

/** Pure voyage rules: arriving, sailing, reporting and how a voyage ends. */

export interface Voyage {
  at: string;
  day: number;
  water: number;
  cargo: Goods[];
  /** Orders delivered or rightly reported. */
  done: number[];
}

export const harbourOf = (spec: Spec, id: string): HarbourSpec | undefined => find(spec.harbours, (h) => h.id === id);
export const producersOf = (spec: Spec, g: Goods) => filter(spec.harbours, (h) => h.goods === g);

export const pending = (spec: Spec, v: Voyage) => filter(range(spec.orders.length), (i) => !includes(v.done, i));
/** Pending orders a route can still fulfil (the unreachable ones only wait to be reported). */
export const deliverable = (spec: Spec, v: Voyage) => filter(pending(spec, v), (i) => !spec.orders[i].unreachable);

export interface Arrival {
  v: Voyage;
  loaded: Goods[];
  delivered: number[];
  refilled: boolean;
}

/** Arriving at `v.at`: a spring refills the barrels, ready and wanted spice is loaded, matching orders are delivered. */
export function arrive(spec: Spec, v: Voyage): Arrival {
  const h = harbourOf(spec, v.at);
  const g = h?.goods;
  const wanted = !!g && (h?.ready ?? 0) <= v.day && !includes(v.cargo, g) && some(deliverable(spec, v), (i) => spec.orders[i].goods === g);
  const loaded = wanted && g ? [g] : [];
  const cargo = uniq([...v.cargo, ...loaded]);
  const delivered = filter(deliverable(spec, v), (i) => spec.orders[i].to === v.at && includes(cargo, spec.orders[i].goods));
  const refilled = !!h?.spring && v.water < spec.water;
  return { v: { ...v, water: h?.spring ? spec.water : v.water, cargo, done: [...v.done, ...delivered] }, loaded, delivered, refilled };
}

export const startVoyage = (spec: Spec): Arrival => arrive(spec, { at: spec.start, day: 0, water: spec.water, cargo: [], done: [] });

/** One day along the lane ⟨v.at, to⟩ (a circuit when to = v.at), then arrival. */
export const sail = (spec: Spec, v: Voyage, to: string): Arrival => arrive(spec, { ...v, at: to, day: v.day + 1, water: v.water - 1 });

/**
 * The route that still fulfils order `i` from the ship's harbour (fetching
 * the spice first when it is not aboard), or null when none follows the arrows.
 */
export function routeFor(spec: Spec, v: Voyage, i: number): string[] | null {
  const o = spec.orders[i];
  if (includes(v.cargo, o.goods)) return pathBetween(spec, v.at, o.to, v.day);
  const via = find(producersOf(spec, o.goods), (p) => reaches(spec, v.at, p.id, v.day) && reaches(spec, p.id, o.to, v.day));
  const first = via ? pathBetween(spec, v.at, via.id, v.day) : null;
  const second = via ? pathBetween(spec, via.id, o.to, v.day) : null;
  return first && second ? [...first, ...second.slice(1)] : null;
}

export type Status = { kind: "play" } | { kind: "won" } | { kind: "late" } | { kind: "dry" } | { kind: "stuck"; order: number };

/** Won when every order is settled; lost when an order became impossible, the deadline passed or the barrels ran dry. */
export function statusOf(spec: Spec, v: Voyage): Status {
  const open = deliverable(spec, v);
  const stuck = find(open, (i) => routeFor(spec, v, i) === null);
  return match({ won: pending(spec, v).length === 0, stuck: stuck !== undefined, late: open.length > 0 && v.day >= spec.deadline, dry: open.length > 0 && v.water <= 0 })
    .with({ won: true }, (): Status => ({ kind: "won" }))
    .with({ stuck: true }, (): Status => ({ kind: "stuck", order: stuck ?? 0 }))
    .with({ late: true }, (): Status => ({ kind: "late" }))
    .with({ dry: true }, (): Status => ({ kind: "dry" }))
    .otherwise((): Status => ({ kind: "play" }));
}
