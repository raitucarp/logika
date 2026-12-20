import { compact, difference, filter, find, flatMap, map, uniq, uniqBy } from "lodash-es";
import type { EquinumerosityItem, EquinumerosityLink } from "@/data/schema/equinumerosity-lab";
import { judgeLinks, targets, type MatchReport } from "./equinumerosity-links";

/** The identity map of a tray: every member to itself. */
export const identityLinks = (items: EquinumerosityItem[]): EquinumerosityLink[] => {
  const createIdentityLink = ({ id }: EquinumerosityItem) => ({ from: id, to: id });
  return map(items, createIdentityLink);
};

/** Reverses every link: the inverse relation, from the right row back to the left. */
export const reverseLinks = (links: EquinumerosityLink[]): EquinumerosityLink[] => {
  const createReverseLink = ({ from, to }: EquinumerosityLink) => ({ from: to, to: from });
  return map(links, createReverseLink);
};

/** Chains f : A → B and g : B → C into g ∘ f : A → C (each link of f followed by every link of g from its end). */
export const composeLinks = (
  firstLinks: EquinumerosityLink[],
  secondLinks: EquinumerosityLink[]
): EquinumerosityLink[] => {
  const createComposeLink = ({ from, to }: EquinumerosityLink) => {
    const linkToFinalTarget = (finalTarget: string) => ({ from, to: finalTarget });
    return map(targets(secondLinks, to), linkToFinalTarget);
  };
  return flatMap(firstLinks, createComposeLink);
};

/** Sets the image of diner `from` (each diner holds one plate in the pickers). */
export const setImage = (links: EquinumerosityLink[], from: string, to: string): EquinumerosityLink[] => {
  const isNotFrom = (link: EquinumerosityLink) => link.from !== from;
  return [...filter(links, isNotFrom), { from, to }];
};

export const ids = (items: EquinumerosityItem[]) => map(items, "id");
export const nameIn = (items: EquinumerosityItem[], id: string | undefined) => find(items, { id })?.name ?? id ?? "";

/** Judges links between two trays of items. */
export const judgeTrays = (
  left: EquinumerosityItem[],
  right: EquinumerosityItem[],
  links: EquinumerosityLink[]
): MatchReport => judgeLinks(ids(left), ids(right), links);

/** The image of an enumeration of A under f: the list f(e(1)), f(e(2)), … (gaps where f says nothing). */
export const pushList = (values: string[], links: EquinumerosityLink[]) => {
  const readFirstImage = (value: string) => targets(links, value)[0] ?? null;
  return map(values, readFirstImage);
};

/** Plates that never show up in a pushed list. */
export const missedBy = (pushed: (string | null)[], plates: EquinumerosityItem[]) =>
  difference(ids(plates), compact(pushed));

interface Overlap {
  readonly diner: string | null;
  readonly plate: string | null;
}

/** The second dulang of the union tab, after the chosen overlaps: its first diner and/or first plate swapped for shared ones. */
export function secondTray(
  diners: EquinumerosityItem[],
  plates: EquinumerosityItem[],
  second: EquinumerosityLink[],
  overlap: Overlap
) {
  const firstDiner = diners[0]?.id;
  const firstPlate = plates[0]?.id;
  const swap = (id: string, old: string | undefined, by: string | null) => (by !== null && id === old ? by : id);
  const swapSharedMembers = ({ from, to }: EquinumerosityLink) => ({
    from: swap(from, firstDiner, overlap.diner),
    to: swap(to, firstPlate, overlap.plate),
  });
  const links = map(second, swapSharedMembers);
  const createDinerId = ({ id }: EquinumerosityItem) => swap(id, firstDiner, overlap.diner);
  const createPlateId = ({ id }: EquinumerosityItem) => swap(id, firstPlate, overlap.plate);
  return {
    dinerIds: map(diners, createDinerId),
    plateIds: map(plates, createPlateId),
    links,
  };
}

interface First {
  readonly dinerIds: string[];
  readonly plateIds: string[];
  readonly links: EquinumerosityLink[];
}

/** The union h = f ∪ g as one map from A ∪ B to C ∪ D, and its verdict. */
export function unionOf(first: First, second: First) {
  const left = uniq([...first.dinerIds, ...second.dinerIds]);
  const right = uniq([...first.plateIds, ...second.plateIds]);
  const toLinkKey = ({ from, to }: EquinumerosityLink) => `${from}|${to}`;
  const links = uniqBy([...first.links, ...second.links], toLinkKey);
  return { left, right, links, report: judgeLinks(left, right, links) };
}
