import { countBy, difference, filter, find, includes, isEqual, join, keys, map, uniq } from "lodash-es";
import { match } from "ts-pattern";
import { isInjective, isSurjective, routeOf, runRoute, type Stations } from "./rules";
import { chainText, domainText, fill, itemText, listOf, nameOf } from "./text";
import type { Carried } from "./travel";
import type { Labels, MakeOrder, Need } from "./types";

/**
 * Explanations of outcomes, each in terms of the concept: where and why a
 * composition is not defined, why a dish differs (often Nelson's left-to-
 * right reading), and why a line keeps or breaks a need, judged from the
 * kinds of its two stations.
 */

/** Why a make order's composition is not defined for its batch ("" when it is). */
export function undefinedWhy(labels: Labels, stations: Stations, makeOrder: MakeOrder) {
  const { chain, from } = makeOrder;
  const runResult = runRoute(stations, routeOf(chain), from);
  if (!runResult.jam) return "";
  const vars = { st: nameOf(stations, runResult.jam), dom: domainText(labels, stations, runResult.jam), chain: chainText(stations, chain), x: itemText(labels, from) };
  const isFirst = runResult.steps.length === 1;
  return fill(isFirst ? labels.whyUndefinedFirst : labels.whyUndefined, { ...vars, v: itemText(labels, runResult.steps[runResult.steps.length - 1]?.from ?? from) });
}

/** A jam explained: the batch's value is not in the station's daerah asal. */
export function jamWhy(labels: Labels, stations: Stations, carried: Carried, isCurrentlyFirst: boolean) {
  const vars = { st: nameOf(stations, carried.jam ?? ""), dom: domainText(labels, stations, carried.jam ?? ""), v: itemText(labels, carried.at) };
  return fill(isCurrentlyFirst ? labels.jamFirst : labels.jamWhy, vars);
}

/** Nelson's mistake: the line was laid in the written order (left to right). */
export const nelsonWhy = ({ nelsonWhy }: Labels, stations: Stations, { chain }: MakeOrder, route: string[]) =>
  chain.length > 1 && isEqual(route, chain)
    ? ` ${fill(nelsonWhy, { chain: chainText(stations, chain), first: nameOf(stations, chain[chain.length - 1]), last: nameOf(stations, chain[0]) })}`
    : "";

/** Why a two-station line keeps (or breaks) a need, read from the kinds of its stations. */
export function kindWhy(labels: Labels, stations: Stations, route: string[], need: Need, isOk: boolean) {
  const [f, g] = map(route, (id) => stations[id]);
  if (route.length !== 2 || !f || !g) return "";
  const vars = { f: f.name, g: g.name };
  const sep = match(isOk)
    .when(() => isOk, () => isInjective(f) && isInjective(g) ? labels.whyBothInj : "")
    .when(() => !isInjective(f), () => labels.whyFInj)
    .otherwise(() => labels.whyGInj);
  const cov = match(isOk)
    .when(() => isOk, () => isSurjective(f) && isSurjective(g) ? labels.whyBothSurj : "")
    .when(() => !isSurjective(g), () => labels.whyGSurj)
    .otherwise(() => labels.whyFSurj);
  return fill(
    match(need)
      .with("separate", () => sep)
      .with("cover", () => cov)
      .with("both", () => join(filter([sep, cov]), " "))
      .exhaustive(),
    vars
  );
}

/** The verdict on a line order's pots (null when the need is kept). */
export function lineFault(labels: Labels, stations: Stations, route: string[], need: Need, pots: string[], outs: Carried[]): string | null {
  const jammed = find(outs, ({ jam }) => jam !== null);
  if (jammed) return jamWhy(labels, stations, jammed, jammed.at === jammed.from);
  const stray = find(outs, ({ value }) => !includes(pots, value));
  if (stray) return fill(labels.lineNotPot, { v: itemText(labels, stray.value ?? ""), pots: listOf(labels, pots) });
  const counts = countBy(outs, "value");
  const merged = find(keys(counts), (key) => counts[key] > 1);
  const missing = difference(pots, uniq(map(outs, ({ value }) => value ?? "")));
  const why = kindWhy(labels, stations, route, need, false);
  if (merged && need !== "cover") return fill(labels.lineMerged, { list: listOf(labels, map(filter(outs, ({ value }) => value === merged), "from")), pot: merged, why });
  if (missing.length && need !== "separate") return fill(labels.lineMissing, { list: listOf(labels, missing), why });
  return null;
}
