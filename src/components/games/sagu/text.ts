import { join, map, padStart } from "lodash-es";
import { match } from "ts-pattern";
import { isNumber, runRoute, wantOf, type Stations } from "./rules";
import type { Labels, Order } from "./types";

/** Wording helpers: placeholders, values, compositions and order titles. */

/** Fills `{key}` placeholders; unknown keys are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

export const listOf = (labels: Labels, items: string[]) => (items.length ? join(items, labels.listJoin) : labels.none);

/** A value as the player reads it ("3 sempe" for numbers). */
export const itemText = (labels: Labels, v: string) => (isNumber(v) ? fill(labels.numUnit, { x: v }) : v);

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
export const fromOf = (o: Order) => (o.kind === "make" ? [o.from] : o.from);

/** The card title of an order. */
export function titleOf(labels: Labels, stations: Stations, o: Order, pots: boolean): string {
  return match(o)
    .with({ kind: "make" }, (m) => {
      const want = wantOf(stations, m);
      if (m.title) return m.title;
      if (m.target && want !== null) return fill(labels.targetTitle, { x: itemText(labels, m.from), y: itemText(labels, want) });
      return m.laid && pots ? fill(labels.potTitle, { x: itemText(labels, m.from) }) : chainText(stations, m.chain);
    })
    .with({ kind: "line" }, (l) => l.title ?? labels.lineTitle)
    .with({ kind: "claim" }, (c) => c.title ?? labels.claimTitle)
    .exhaustive();
}

/** The batch's path, value by value, up to where it would jam ("batang ↦ empulur ↦ tepung"). */
export function traceText(labels: Labels, stations: Stations, route: string[], x: string) {
  const r = runRoute(stations, route, x);
  const path = join(map([x, ...map(r.steps.filter((s) => s.to !== null), "to")], (v) => itemText(labels, v ?? "")), " ↦ ");
  return r.jam ? fill(labels.traceJam, { path, st: nameOf(stations, r.jam) }) : path;
}

/** The daerah asal of a station, for notes ("tepung, ikan" or "bilangan asli"). */
export const domainText = (labels: Labels, stations: Stations, id: string) => {
  const st = stations[id];
  return st?.arith ? labels.naturals : listOf(labels, map(Object.keys(st?.map ?? {}), (v) => itemText(labels, v)));
};
