import { every, filter, find, fromPairs, includes, isEqual, map, reverse, some, sortBy } from "lodash-es";
import type { KnotSpec } from "./types";

/**
 * The pure tree model: every knot names its one parent (the root none).
 * The order is "x ≤ y when x lies on y's line down to the root", so the
 * line of a knot is exactly {y | y ≤ x}, a chain, and the branches are the
 * lines of the leaves read from the root upward.
 */

export interface Tree {
  ids: string[];
  parent: Record<string, string | null>;
  label: Record<string, string>;
}

export const treeOf = (knots: KnotSpec[]): Tree => ({
  ids: map(knots, "id"),
  parent: fromPairs(map(knots, (k) => [k.id, k.parent])),
  label: fromPairs(map(knots, (k) => [k.id, k.label ?? k.id])),
});

export const rootOf = (t: Tree) => find(t.ids, (id) => t.parent[id] === null) ?? t.ids[0];

export const kidsOf = (t: Tree, id: string) => filter(t.ids, (k) => t.parent[k] === id);

/** The knot and everything below it, from the knot down to the root (guards against bad data). */
export const lineOf = (t: Tree, id: string, seen: string[] = []): string[] => {
  const p = t.parent[id];
  return p === null || p === undefined || includes(seen, id) ? [id] : [id, ...lineOf(t, p, [...seen, id])];
};

/** x < y: x is a strict ancestor of y. */
export const below = (t: Tree, x: string, y: string) => x !== y && includes(lineOf(t, y), x);

export const leq = (t: Tree, x: string, y: string) => x === y || below(t, x, y);

export const comparable = (t: Tree, x: string, y: string) => leq(t, x, y) || leq(t, y, x);

/** The knot right above x on the way up to y (x < z ≤ y with z a successor of x). */
export const between = (t: Tree, x: string, y: string) => find(lineOf(t, y), (z) => t.parent[z] === x) ?? y;

export const depthOf = (t: Tree, id: string) => lineOf(t, id).length - 1;

export const leavesOf = (t: Tree) => filter(t.ids, (id) => kidsOf(t, id).length === 0);

/** Every branch (maximal chain), root first, in the order of its leaf. */
export const branchesOf = (t: Tree) => map(leavesOf(t), (leaf) => reverse(lineOf(t, leaf)));

export const sameSet = (a: string[], b: string[]) => isEqual(sortBy(a), sortBy(b));

/** First pair of the set that is not comparable. */
export const apartPair = (t: Tree, set: string[]) => {
  const x = find(set, (a) => some(set, (b) => !comparable(t, a, b)));
  return x ? ([x, find(set, (b) => !comparable(t, x, b)) ?? x] as const) : null;
};

/** A knot outside the chain comparable with every member: the chain can still grow. */
export const extender = (t: Tree, set: string[]) => find(t.ids, (z) => !includes(set, z) && every(set, (x) => comparable(t, x, z)));

/** Ancestors of x, nearest first, without x. */
export const ancestorsOf = (t: Tree, id: string) => lineOf(t, id).slice(1);

/** Ids ordered by their names (a card that lists ancestors must not give away their order). */
export const sortedNames = (t: Tree, ids: string[]) => sortBy(ids, (id) => t.label[id] ?? id);
