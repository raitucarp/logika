import { compact, difference, filter, find, flatMap, map, uniq, uniqBy } from "lodash-es";
import type { EquItem, EquLink } from "@/data/schema/equinumerosity-lab";
import { judgeLinks, targets, type MatchReport } from "./equ-math";

/** The identity map of a tray: every member to itself. */
export const identityLinks = (items: EquItem[]): EquLink[] => map(items, ({ id }) => ({ from: id, to: id }));

/** Reverses every link: the inverse relation, from the right row back to the left. */
export const reverseLinks = (links: EquLink[]): EquLink[] => map(links, ({ from, to }) => ({ from: to, to: from }));

/** Chains f : A → B and g : B → C into g ∘ f : A → C (each link of f followed by every link of g from its end). */
export const composeLinks = (f: EquLink[], g: EquLink[]): EquLink[] =>
  flatMap(f, ({ from, to }) => map(targets(g, to), (c) => ({ from, to: c })));

/** Sets the image of diner `from` (each diner holds one plate in the pickers). */
export const setImage = (links: EquLink[], from: string, to: string): EquLink[] => [
  ...filter(links, (l) => l.from !== from),
  { from, to },
];

export const ids = (items: EquItem[]) => map(items, "id");
export const nameIn = (items: EquItem[], id: string | undefined) => find(items, { id })?.name ?? id ?? "";

/** Judges links between two trays of items. */
export const judgeTrays = (left: EquItem[], right: EquItem[], links: EquLink[]): MatchReport =>
  judgeLinks(ids(left), ids(right), links);

/** The image of an enumeration of A under f: the list f(e(1)), f(e(2)), … (gaps where f says nothing). */
export const pushList = (values: string[], f: EquLink[]) => map(values, (a) => targets(f, a)[0] ?? null);

/** Plates that never show up in a pushed list. */
export const missedBy = (pushed: (string | null)[], plates: EquItem[]) => difference(ids(plates), compact(pushed));

/** The second dulang of the union tab, after the chosen overlaps: its first diner and/or first plate swapped for shared ones. */
export function secondTray(
  diners: EquItem[],
  plates: EquItem[],
  second: EquLink[],
  overlap: { readonly diner: string | null; readonly plate: string | null }
) {
  const firstDiner = diners[0]?.id;
  const firstPlate = plates[0]?.id;
  const swap = (id: string, old: string | undefined, by: string | null) => (by !== null && id === old ? by : id);
  const links = map(second, ({ from, to }) => ({ from: swap(from, firstDiner, overlap.diner), to: swap(to, firstPlate, overlap.plate) }));
  return {
    dinerIds: map(diners, ({ id }) => swap(id, firstDiner, overlap.diner)),
    plateIds: map(plates, ({ id }) => swap(id, firstPlate, overlap.plate)),
    links,
  };
}

/** The union h = f ∪ g as one map from A ∪ B to C ∪ D, and its verdict. */
export function unionOf(
  first: { readonly dinerIds: string[]; readonly plateIds: string[]; readonly links: EquLink[] },
  second: { readonly dinerIds: string[]; readonly plateIds: string[]; readonly links: EquLink[] }
) {
  const left = uniq([...first.dinerIds, ...second.dinerIds]);
  const right = uniq([...first.plateIds, ...second.plateIds]);
  const links = uniqBy([...first.links, ...second.links], ({ from, to }) => `${from}|${to}`);
  return { left, right, links, report: judgeLinks(left, right, links) };
}
