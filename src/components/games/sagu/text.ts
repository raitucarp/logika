import { join, map, padStart } from "lodash-es";
import { match } from "ts-pattern";
import { wantOf } from "./rules";
import { isNumber, runRoute, type Stations } from "./stations";
import type { Labels, Order, MakeOrder, LineOrder, ClaimOrder } from "./types";
import type { Step } from "./stations";

/** Wording helpers: placeholders, values, compositions and order titles. */

/** Fills `{key}` placeholders; unknown keys are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

export const listOf = ({ listJoin, none }: Labels, items: string[]) => (items.length ? join(items, listJoin) : none);

/** A value as the player reads it ("3 sempe" for numbers). */
export const itemText = ({ numUnit: numberUnit }: Labels, itemId: string) => (isNumber(itemId) ? fill(numberUnit, { x: itemId }) : itemId);

export const nameOf = (stations: Stations, id: string) => stations[id]?.name ?? id;

/** A composition as written: outermost first, joined by ∘. */
export const chainText = (stations: Stations, chain: string[]) => {
  const writeStationName = (id: string) => nameOf(stations, id);
  return join(map(chain, writeStationName), " ∘ ");
};

/** A route (visiting order) written as the composition it makes. */
export const routeText = (stations: Stations, route: string[]) => chainText(stations, [...route].reverse());

export const clock = (seconds: number) => {
  const wholeSeconds = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(wholeSeconds / 60)}:${padStart(String(wholeSeconds % 60), 2, "0")}`;
};

/** The batches of an order. */
export const fromOf = ({ kind, from }: Order) => (kind === "make" ? [from] : from);

/** The card title of an order. */
export function titleOf(labels: Labels, stations: Stations, order: Order, hasPots: boolean): string {
  const whenMake = (makeOrder: MakeOrder) => {
    const { title, target, from, laid, chain } = makeOrder;
    const want = wantOf(stations, makeOrder);
    if (title) return title;
    if (target && want !== null)
      return fill(labels.targetTitle, { x: itemText(labels, from), y: itemText(labels, want) });
    return laid && hasPots ? fill(labels.potTitle, { x: itemText(labels, from) }) : chainText(stations, chain);
  };
  const whenLine = ({ title }: LineOrder) => title ?? labels.lineTitle;
  const whenClaim = ({ title }: ClaimOrder) => title ?? labels.claimTitle;
  return match(order)
    .with({ kind: "make" }, whenMake)
    .with({ kind: "line" }, whenLine)
    .with({ kind: "claim" }, whenClaim)
    .exhaustive();
}

const hasOutput = ({ to }: Step) => to !== null;

/** The batch's path, value by value, up to where it would jam ("batang ↦ empulur ↦ tepung"). */
export function traceText(labels: Labels, stations: Stations, route: string[], x: string) {
  const runResult = runRoute(stations, route, x);
  const writePathItem = (itemId: string | null) => itemText(labels, itemId ?? "");
  const path = join(map([x, ...map(runResult.steps.filter(hasOutput), "to")], writePathItem), " ↦ ");
  return runResult.jam ? fill(labels.traceJam, { path, st: nameOf(stations, runResult.jam) }) : path;
}

/** The daerah asal of a station, for notes ("tepung, ikan" or "bilangan asli"). */
export const domainText = (labels: Labels, stations: Stations, id: string) => {
  const station = stations[id];
  const writeDomainItem = (key: string) => itemText(labels, key);
  return station?.arithmetic ? labels.naturals : listOf(labels, map(Object.keys(station?.map ?? {}), writeDomainItem));
};
