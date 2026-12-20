import { constant, countBy, difference, filter, find, includes, isEqual, join, keys, map, uniq } from "lodash-es";
import { match } from "ts-pattern";
import { isInjective, isSurjective } from "./rules";
import { routeOf, runRoute, type Stations } from "./stations";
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
  const variables = {
    st: nameOf(stations, runResult.jam),
    dom: domainText(labels, stations, runResult.jam),
    chain: chainText(stations, chain),
    x: itemText(labels, from),
  };
  const isFirst = runResult.steps.length === 1;
  return fill(isFirst ? labels.whyUndefinedFirst : labels.whyUndefined, {
    ...variables,
    v: itemText(labels, runResult.steps[runResult.steps.length - 1]?.from ?? from),
  });
}

/** A jam explained: the batch's value is not in the station's daerah asal. */
export function jamWhy(labels: Labels, stations: Stations, carried: Carried, isCurrentlyFirst: boolean) {
  const variables = {
    st: nameOf(stations, carried.jam ?? ""),
    dom: domainText(labels, stations, carried.jam ?? ""),
    v: itemText(labels, carried.at),
  };
  return fill(isCurrentlyFirst ? labels.jamFirst : labels.jamWhy, variables);
}

/** Nelson's mistake: the line was laid in the written order (left to right). */
export const nelsonWhy = ({ nelsonWhy }: Labels, stations: Stations, { chain }: MakeOrder, route: string[]) =>
  chain.length > 1 && isEqual(route, chain)
    ? ` ${fill(nelsonWhy, { chain: chainText(stations, chain), first: nameOf(stations, chain[chain.length - 1]), last: nameOf(stations, chain[0]) })}`
    : "";

/** Why a two-station line keeps (or breaks) a need, read from the kinds of its stations. */
export function kindWhy(labels: Labels, stations: Stations, route: string[], need: Need, isOk: boolean) {
  const readStation = (id: string) => stations[id];
  const [firstStation, secondStation] = map(route, readStation);
  if (route.length !== 2 || !firstStation || !secondStation) return "";
  const variables = { f: firstStation.name, g: secondStation.name };
  const whenInjectiveKept = () => (isInjective(firstStation) && isInjective(secondStation) ? labels.whyBothInj : "");
  const isNotInjectiveFirstStation = () => !isInjective(firstStation);
  const separator = match(isOk)
    .when(constant(isOk), whenInjectiveKept)
    .when(isNotInjectiveFirstStation, constant(labels.whyFInj))
    .otherwise(constant(labels.whyGInj));
  const whenSurjectiveKept = () =>
    isSurjective(firstStation) && isSurjective(secondStation) ? labels.whyBothSurj : "";
  const isNotSurjectiveSecondStation = () => !isSurjective(secondStation);
  const coverage = match(isOk)
    .when(constant(isOk), whenSurjectiveKept)
    .when(isNotSurjectiveSecondStation, constant(labels.whyGSurj))
    .otherwise(constant(labels.whyFSurj));
  const whenBoth = () => join(filter([separator, coverage]), " ");
  return fill(
    match(need)
      .with("separate", constant(separator))
      .with("cover", constant(coverage))
      .with("both", whenBoth)
      .exhaustive(),
    variables
  );
}

/** The verdict on a line order's pots (null when the need is kept). */
export function lineFault(
  labels: Labels,
  stations: Stations,
  route: string[],
  need: Need,
  pots: string[],
  outs: Carried[]
): string | null {
  const hasJam = ({ jam }: Carried) => jam !== null;
  const jammed = find(outs, hasJam);
  if (jammed) return jamWhy(labels, stations, jammed, jammed.at === jammed.from);
  const isStrayOutput = ({ value }: Carried) => !includes(pots, value);
  const stray = find(outs, isStrayOutput);
  if (stray) return fill(labels.lineNotPot, { v: itemText(labels, stray.value ?? ""), pots: listOf(labels, pots) });
  const counts = countBy(outs, "value");
  const isMergedValue = (key: string) => counts[key] > 1;
  const merged = find(keys(counts), isMergedValue);
  const readOutputValue = ({ value }: Carried) => value ?? "";
  const missing = difference(pots, uniq(map(outs, readOutputValue)));
  const why = kindWhy(labels, stations, route, need, false);
  if (merged && need !== "cover") {
    const isValueOfMerged = ({ value }: Carried) => value === merged;
    return fill(labels.lineMerged, {
      list: listOf(labels, map(filter(outs, isValueOfMerged), "from")),
      pot: merged,
      why,
    });
  }
  if (missing.length && need !== "separate") return fill(labels.lineMissing, { list: listOf(labels, missing), why });
  return null;
}
