import { every, filter, find, fromPairs, includes, isEqual, map, reverse, some, sortBy } from "lodash-es";
import type { KnotSpecification } from "./types";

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

export const treeOf = (knots: KnotSpecification[]): Tree => {
  const toParentEntry = ({ id, parent }: KnotSpecification): [string, string | null] => [id, parent];
  const toLabelEntry = ({ id, label }: KnotSpecification): [string, string] => [id, label ?? id];
  return {
    ids: map(knots, "id"),
    parent: fromPairs(map(knots, toParentEntry)),
    label: fromPairs(map(knots, toLabelEntry)),
  };
};

export const rootOf = ({ ids, parent }: Tree) => {
  const isRootKnot = (id: string) => parent[id] === null;
  return find(ids, isRootKnot) ?? ids[0];
};

export const kidsOf = ({ ids, parent }: Tree, id: string) => {
  const isChildOfKnot = (kidId: string) => parent[kidId] === id;
  return filter(ids, isChildOfKnot);
};

/** The knot and everything below it, from the knot down to the root (guards against bad data). */
export const lineOf = (tree: Tree, id: string, seen: string[] = []): string[] => {
  const parentId = tree.parent[id];
  return parentId === null || parentId === undefined || includes(seen, id)
    ? [id]
    : [id, ...lineOf(tree, parentId, [...seen, id])];
};

/** x < y: x is a strict ancestor of y. */
export const below = (tree: Tree, x: string, y: string) => x !== y && includes(lineOf(tree, y), x);

export const lessOrEqual = (tree: Tree, x: string, y: string) => x === y || below(tree, x, y);

export const comparable = (tree: Tree, x: string, y: string) => lessOrEqual(tree, x, y) || lessOrEqual(tree, y, x);

/** The knot right above x on the way up to y (x < z ≤ y with z a successor of x). */
export const between = (tree: Tree, x: string, y: string) => {
  const isSuccessorOfLower = (z: string) => tree.parent[z] === x;
  return find(lineOf(tree, y), isSuccessorOfLower) ?? y;
};

export const depthOf = (tree: Tree, id: string) => lineOf(tree, id).length - 1;

export const leavesOf = (tree: Tree) => {
  const isLengthOfZero = (id: string) => kidsOf(tree, id).length === 0;
  return filter(tree.ids, isLengthOfZero);
};

/** Every branch (maximal chain), root first, in the order of its leaf. */
export const branchesOf = (tree: Tree) => {
  const createBranch = (leaf: string) => reverse(lineOf(tree, leaf));
  return map(leavesOf(tree), createBranch);
};

export const sameSet = (first: string[], second: string[]) => isEqual(sortBy(first), sortBy(second));

/** First pair of the set that is not comparable. */
export const apartPair = (tree: Tree, set: string[]) => {
  const hasIncomparableKnot = (knotId: string) => {
    const isIncomparableToKnot = (otherId: string) => !comparable(tree, knotId, otherId);
    return some(set, isIncomparableToKnot);
  };
  const x = find(set, hasIncomparableKnot);
  if (!x) return null;
  const isIncomparableToFirst = (otherId: string) => !comparable(tree, x, otherId);
  return [x, find(set, isIncomparableToFirst) ?? x] as const;
};

/** A knot outside the chain comparable with every member: the chain can still grow. */
export const extender = (tree: Tree, set: string[]) => {
  const canExtendChain = (z: string) => {
    const isComparableToCandidate = (x: string) => comparable(tree, x, z);
    return !includes(set, z) && every(set, isComparableToCandidate);
  };
  return find(tree.ids, canExtendChain);
};

/** Ancestors of x, nearest first, without x. */
export const ancestorsOf = (tree: Tree, id: string) => lineOf(tree, id).slice(1);

/** Ids ordered by their names (a card that lists ancestors must not give away their order). */
export const sortedNames = ({ label }: Tree, ids: string[]) => {
  const readKnotName = (id: string) => label[id] ?? id;
  return sortBy(ids, readKnotName);
};
