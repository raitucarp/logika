import { join, map, padStart } from "lodash-es";
import { match } from "ts-pattern";
import { isNumber, runRoute, wantOf, type Stations } from "./rules";
import type { Labels, Order } from "./types";

/** Wording helpers: placeholders, values, compositions and order titles. */

/** Fills `{key}` placeholders; unknown keys are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

export const listOf = ({ listJoin, none }: Labels, items: string[]) => (items.length ? join(items, listJoin) : none);

/** A value as the player reads it ("3 sempe" for numbers). */
export const itemText = ({ numUnit }: Labels, v: string) => (isNumber(v) ? fill(numUnit, { x: v }) : v);

export const nameOf = (stations: Stations, id: string) => stations[id]?.name ?? id;

/** A composition as written: outermost first, joined by ∘. */
export const chainText = (stations: Stations, chain: string[]) => join(map(chain, (id) => nameOf(stations, id)), " ∘ ");

/** A route (visiting order) written as the composition it makes. */
export const routeText = (stations: Stations, route: string[]) => chainText(stations, [...route].reverse());

export const clock = (seconds: number) => {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${padStart(String(s % 60), 2, "0")}`;
};

/** The batches of an order. */
export const fromOf = ({ kind, from }: Order) => (kind === "make" ? [from] : from);

/** The card title of an order. */
export function titleOf(labels: Labels, stations: Stations, order: Order, hasPots: boolean): string {
  return match(order)
    .with({ kind: "make" }, (makeOrder) => {
      const { title, target, from, laid, chain } = makeOrder;
      const want = wantOf(stations, makeOrder);
      if (title) return title;
      if (target && want !== null) return fill(labels.targetTitle, { x: itemText(labels, from), y: itemText(labels, want) });
      return laid && hasPots ? fill(labels.potTitle, { x: itemText(labels, from) }) : chainText(stations, chain);
    })
    .with({ kind: "line" }, ({ title }) => title ?? labels.lineTitle)
    .with({ kind: "claim" }, ({ title }) => title ?? labels.claimTitle)
    .exhaustive();
}

/** The batch's path, value by value, up to where it would jam ("batang ↦ empulur ↦ tepung"). */
export function traceText(labels: Labels, stations: Stations, route: string[], x: string) {
  const runResult = runRoute(stations, route, x);
  const path = join(map([x, ...map(runResult.steps.filter(({ to }) => to !== null), "to")], (v) => itemText(labels, v ?? "")), " ↦ ");
  return runResult.jam ? fill(labels.traceJam, { path, st: nameOf(stations, runResult.jam) }) : path;
}

/** The daerah asal of a station, for notes ("tepung, ikan" or "bilangan asli"). */
export const domainText = (labels: Labels, stations: Stations, id: string) => {
  const station = stations[id];
  return station?.arith ? labels.naturals : listOf(labels, map(Object.keys(station?.map ?? {}), (key) => itemText(labels, key)));
};
