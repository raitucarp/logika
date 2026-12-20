import {
  countBy,
  difference,
  every,
  filter,
  find,
  flatMap,
  fromPairs,
  includes,
  map,
  maxBy,
  reject,
  some,
  uniq,
} from "lodash-es";
import { match } from "ts-pattern";
import type { KnotSpecification } from "./types";

interface ReadLengthInput {
  fed: string[];
}

/**
 * Pure rules of the wild banyan. Every twig is a link from a lower knot to a
 * higher one; a link from the soil (`from` null) is a trunk or an aerial
 * root. The banyan is a tree when exactly one knot stands on the soil (the
 * one least element), every other knot hangs on exactly one parent, and
 * every knot can be reached from that root. A cut is harmful when no single
 * trunk can still feed every knot afterwards.
 */

export interface Link {
  readonly key: string;
  readonly from: string | null;
  readonly to: string;
}

export const linkKey = (from: string | null, to: string) => `${from ?? "~"}>${to}`;

export const linksOf = (knots: KnotSpecification[]): Link[] => {
  const createLink = ({ parent, id, extra, ground }: KnotSpecification) => {
    const createExtraLink = (extraParent: string) => ({ key: linkKey(extraParent, id), from: extraParent, to: id });
    return [
      { key: linkKey(parent, id), from: parent, to: id },
      ...map(extra ?? [], createExtraLink),
      ...(ground && parent !== null ? [{ key: linkKey(null, id), from: null, to: id }] : []),
    ];
  };
  return flatMap(knots, createLink);
};

/** Knots reachable from `start` along twigs (never through the soil). */
export function reach(links: Link[], start: string): string[] {
  const go = (seen: string[], frontier: string[]): string[] => {
    const listKnotsAbove = (knotId: string) => map(filter(links, { from: knotId }), "to");
    const next = difference(uniq(flatMap(frontier, listKnotsAbove)), seen);
    return next.length === 0 ? seen : go([...seen, ...next], next);
  };
  return go([start], [start]);
}

export const trunks = (links: Link[]) => map(filter(links, { from: null }), "to");

const readLength = ({ fed }: ReadLengthInput) => fed.length;

/** The trunk that feeds the most knots, with what it feeds. */
export const bestTrunk = (links: Link[]) => {
  const measureTrunkReach = (trunk: string) => ({ c: trunk, fed: reach(links, trunk) });
  return maxBy(map(trunks(links), measureTrunkReach), readLength);
};

export const feedsAll = (links: Link[], ids: string[]) => {
  const isFedByTrunk = (id: string) => includes(bestTrunk(links)?.fed ?? [], id);
  return every(ids, isFedByTrunk);
};

export function isTree(links: Link[], ids: string[]) {
  const inDegrees = countBy(links, "to");
  const hasSingleParent = (id: string) => inDegrees[id] === 1;
  return trunks(links).length === 1 && every(ids, hasSingleParent) && feedsAll(links, ids);
}

/** Twigs still to cut before the banyan is a tree (a tree of n knots has n links, its trunk included). */
export const excess = (links: Link[], ids: string[]) => links.length - ids.length;

export type CutKind = "ground" | "loop" | "fused" | "trunk" | "second" | "orphan" | "cycle";

export interface CutVerdict {
  readonly isOk: boolean;
  readonly kind: CutKind;
  /** The knot the twig holds (or the one that would fall). */
  readonly knot: string;
  /** The twig's lower end, or the parent that only hangs on a loop. */
  readonly via: string | null;
}

const whenAerialRoot = () => "ground" as const;
const whenLoop = () => "loop" as const;
const otherwiseFused = () => "fused" as const;
const whenTrunkCut = () => "trunk" as const;
const whenRooted = () => "second" as const;
const whenAlone = () => "orphan" as const;
const otherwiseCycle = () => "cycle" as const;

/** What cutting the twig does: a good cut keeps one trunk feeding everything. */
export function cutVerdict(links: Link[], ids: string[], key: string): CutVerdict {
  const link = find(links, { key }) ?? { key, from: null, to: ids[0] };
  const rest = reject(links, { key });
  const fed = bestTrunk(rest)?.fed ?? [];
  const isLostKnot = (id: string) => !includes(fed, id);
  const lost = filter(ids, isLostKnot);
  if (lost.length === 0) {
    const isLoop = link.from !== null && includes(reach(links, link.to), link.from);
    const kind = match({ soil: link.from === null, isLoop })
      .with({ soil: true }, whenAerialRoot)
      .with({ isLoop: true }, whenLoop)
      .otherwise(otherwiseFused);
    return { isOk: true, kind, knot: link.to, via: link.from };
  }
  const knot = includes(lost, link.to) ? link.to : lost[0];
  const isOtherParentLink = ({ to, from }: Link) => to === knot && from !== null;
  const others = map(filter(rest, isOtherParentLink), "from");
  const isSoilLinkToKnot = ({ to, from }: Link) => to === knot && from === null;
  const isRooted = some(rest, isSoilLinkToKnot);
  const kind = match({ soil: link.from === null && knot === link.to, isRooted, isAlone: others.length === 0 })
    .with({ soil: true }, whenTrunkCut)
    .with({ isRooted: true }, whenRooted)
    .with({ isAlone: true }, whenAlone)
    .otherwise(otherwiseCycle);
  return { isOk: false, kind, knot, via: kind === "cycle" ? (others[0] ?? null) : link.from };
}

/** Parents left once the banyan is a tree (to read it as the tree model). */
export const parentsOf = (links: Link[], ids: string[]): Record<string, string | null> => {
  const createParent = (id: string): [string, string | null] => {
    const isLinkToKnot = ({ to }: Link) => to === id;
    return [id, find(links, isLinkToKnot)?.from ?? null];
  };
  return fromPairs(map(ids, createParent));
};
