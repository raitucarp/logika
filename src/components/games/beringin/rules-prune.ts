import { countBy, difference, every, filter, find, flatMap, fromPairs, includes, map, maxBy, reject, some, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { KnotSpec } from "./types";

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

export const linksOf = (knots: KnotSpec[]): Link[] =>
  flatMap(knots, ({ parent, id, extra, ground }) => [
    { key: linkKey(parent, id), from: parent, to: id },
    ...map(extra ?? [], (p) => ({ key: linkKey(p, id), from: p, to: id })),
    ...(ground && parent !== null ? [{ key: linkKey(null, id), from: null, to: id }] : []),
  ]);

/** Knots reachable from `start` along twigs (never through the soil). */
export function reach(links: Link[], start: string): string[] {
  const go = (seen: string[], frontier: string[]): string[] => {
    const next = difference(uniq(flatMap(frontier, (f) => map(filter(links, { from: f }), "to"))), seen);
    return next.length === 0 ? seen : go([...seen, ...next], next);
  };
  return go([start], [start]);
}

export const trunks = (links: Link[]) => map(filter(links, { from: null }), "to");

/** The trunk that feeds the most knots, with what it feeds. */
export const bestTrunk = (links: Link[]) => maxBy(map(trunks(links), (trunk) => ({ c: trunk, fed: reach(links, trunk) })), ({ fed }) => fed.length);

export const feedsAll = (links: Link[], ids: string[]) => every(ids, (id) => includes(bestTrunk(links)?.fed ?? [], id));

export function isTree(links: Link[], ids: string[]) {
  const inDeg = countBy(links, "to");
  return trunks(links).length === 1 && every(ids, (id) => inDeg[id] === 1) && feedsAll(links, ids);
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

/** What cutting the twig does: a good cut keeps one trunk feeding everything. */
export function cutVerdict(links: Link[], ids: string[], key: string): CutVerdict {
  const link = find(links, { key }) ?? { key, from: null, to: ids[0] };
  const rest = reject(links, { key });
  const fed = bestTrunk(rest)?.fed ?? [];
  const lost = filter(ids, (id) => !includes(fed, id));
  if (lost.length === 0) {
    const isLoop = link.from !== null && includes(reach(links, link.to), link.from);
    const kind = match({ soil: link.from === null, isLoop })
      .with({ soil: true }, () => "ground" as const)
      .with({ isLoop: true }, () => "loop" as const)
      .otherwise(() => "fused" as const);
    return { isOk: true, kind, knot: link.to, via: link.from };
  }
  const knot = includes(lost, link.to) ? link.to : lost[0];
  const others = map(filter(rest, ({ to, from }) => to === knot && from !== null), "from");
  const isRooted = some(rest, ({ to, from }) => to === knot && from === null);
  const kind = match({ soil: link.from === null && knot === link.to, isRooted, isAlone: others.length === 0 })
    .with({ soil: true }, () => "trunk" as const)
    .with({ isRooted: true }, () => "second" as const)
    .with({ isAlone: true }, () => "orphan" as const)
    .otherwise(() => "cycle" as const);
  return { isOk: false, kind, knot, via: kind === "cycle" ? (others[0] ?? null) : link.from };
}

/** Parents left once the banyan is a tree (to read it as the tree model). */
export const parentsOf = (links: Link[], ids: string[]): Record<string, string | null> =>
  fromPairs(map(ids, (id) => [id, find(links, ({ to }) => to === id)?.from ?? null]));
