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
export function undefinedWhy(labels: Labels, stations: Stations, o: MakeOrder) {
  const r = runRoute(stations, routeOf(o.chain), o.from);
  if (!r.jam) return "";
  const vars = { st: nameOf(stations, r.jam), dom: domainText(labels, stations, r.jam), chain: chainText(stations, o.chain), x: itemText(labels, o.from) };
  const first = r.steps.length === 1;
  return fill(first ? labels.whyUndefinedFirst : labels.whyUndefined, { ...vars, v: itemText(labels, r.steps[r.steps.length - 1]?.from ?? o.from) });
}

/** A jam explained: the batch's value is not in the station's daerah asal. */
export function jamWhy(labels: Labels, stations: Stations, c: Carried, first: boolean) {
  const vars = { st: nameOf(stations, c.jam ?? ""), dom: domainText(labels, stations, c.jam ?? ""), v: itemText(labels, c.at) };
  return fill(first ? labels.jamFirst : labels.jamWhy, vars);
}

/** Nelson's mistake: the line was laid in the written order (left to right). */
export const nelsonWhy = (labels: Labels, stations: Stations, o: MakeOrder, route: string[]) =>
  o.chain.length > 1 && isEqual(route, o.chain)
    ? ` ${fill(labels.nelsonWhy, { chain: chainText(stations, o.chain), first: nameOf(stations, o.chain[o.chain.length - 1]), last: nameOf(stations, o.chain[0]) })}`
    : "";

/** Why a two-station line keeps (or breaks) a need, read from the kinds of its stations. */
export function kindWhy(labels: Labels, stations: Stations, route: string[], need: Need, ok: boolean) {
  const [f, g] = map(route, (id) => stations[id]);
  if (route.length !== 2 || !f || !g) return "";
  const vars = { f: f.name, g: g.name };
  const sep = ok ? (isInjective(f) && isInjective(g) ? labels.whyBothInj : "") : !isInjective(f) ? labels.whyFInj : labels.whyGInj;
  const cov = ok ? (isSurjective(f) && isSurjective(g) ? labels.whyBothSurj : "") : !isSurjective(g) ? labels.whyGSurj : labels.whyFSurj;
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
  const jammed = find(outs, (c) => c.jam !== null);
  if (jammed) return jamWhy(labels, stations, jammed, jammed.at === jammed.from);
  const stray = find(outs, (c) => !includes(pots, c.value));
  if (stray) return fill(labels.lineNotPot, { v: itemText(labels, stray.value ?? ""), pots: listOf(labels, pots) });
  const counts = countBy(outs, "value");
  const merged = find(keys(counts), (p) => counts[p] > 1);
  const missing = difference(pots, uniq(map(outs, (c) => c.value ?? "")));
  const why = kindWhy(labels, stations, route, need, false);
  if (merged && need !== "cover") return fill(labels.lineMerged, { list: listOf(labels, map(filter(outs, (c) => c.value === merged), "from")), pot: merged, why });
  if (missing.length && need !== "separate") return fill(labels.lineMissing, { list: listOf(labels, missing), why });
  return null;
}
