import { every, filter, find, fromPairs, includes, isEqual, map, reverse, some, sortBy } from "lodash-es";
import type { KnotSpec } from "./types";

/**
 * The pure tree model: every knot names its one parent (the root none).
 * The order is "x ≤ y when x lies on y's line down to the root", so the
 * line of a knot is exactly {y | y ≤ x}, a chain, and the branches are the
 * lines of the leaves read from the root upward.
 */

export interface Tree {
  readonly ids: string[];
  readonly parent: Record<string, string | null>;
  readonly label: Record<string, string>;
}

export const treeOf = (knots: KnotSpec[]): Tree => ({
  ids: map(knots, "id"),
  parent: fromPairs(map(knots, ({ id, parent }) => [id, parent])),
  label: fromPairs(map(knots, ({ id, label }) => [id, label ?? id])),
});

export const rootOf = ({ ids, parent }: Tree) => find(ids, (id) => parent[id] === null) ?? ids[0];

export const kidsOf = ({ ids, parent }: Tree, id: string) => filter(ids, (k) => parent[k] === id);

/** The knot and everything below it, from the knot down to the root (guards against bad data). */
export const lineOf = (tree: Tree, id: string, seen: string[] = []): string[] => {
  const p = tree.parent[id];
  return p === null || p === undefined || includes(seen, id) ? [id] : [id, ...lineOf(tree, p, [...seen, id])];
};

/** x < y: x is a strict ancestor of y. */
export const below = (tree: Tree, x: string, y: string) => x !== y && includes(lineOf(tree, y), x);

export const leq = (tree: Tree, x: string, y: string) => x === y || below(tree, x, y);

export const comparable = (tree: Tree, x: string, y: string) => leq(tree, x, y) || leq(tree, y, x);

/** The knot right above x on the way up to y (x < z ≤ y with z a successor of x). */
export const between = (tree: Tree, x: string, y: string) => find(lineOf(tree, y), (z) => tree.parent[z] === x) ?? y;

export const depthOf = (tree: Tree, id: string) => lineOf(tree, id).length - 1;

export const leavesOf = (tree: Tree) => filter(tree.ids, (id) => kidsOf(tree, id).length === 0);

/** Every branch (maximal chain), root first, in the order of its leaf. */
export const branchesOf = (tree: Tree) => map(leavesOf(tree), (leaf) => reverse(lineOf(tree, leaf)));

export const sameSet = (a: string[], b: string[]) => isEqual(sortBy(a), sortBy(b));

/** First pair of the set that is not comparable. */
export const apartPair = (tree: Tree, set: string[]) => {
  const x = find(set, (a) => some(set, (b) => !comparable(tree, a, b)));
  return x ? ([x, find(set, (b) => !comparable(tree, x, b)) ?? x] as const) : null;
};

/** A knot outside the chain comparable with every member: the chain can still grow. */
export const extender = (tree: Tree, set: string[]) => find(tree.ids, (z) => !includes(set, z) && every(set, (x) => comparable(tree, x, z)));

/** Ancestors of x, nearest first, without x. */
export const ancestorsOf = (tree: Tree, id: string) => lineOf(tree, id).slice(1);

/** Ids ordered by their names (a card that lists ancestors must not give away their order). */
export const sortedNames = ({ label }: Tree, ids: string[]) => sortBy(ids, (id) => label[id] ?? id);
