import { flatMap, reduce, times } from "lodash-es";
import { finiteCount, finiteKids, hash, infiniteSpecification, kid } from "./tree-konig-math-helpers";

/**
 * A knot of an infinite, finitely branching banyan. Ids are the birth-order addresses that lead to the
 * knot (so the tree is a subtree of ℕ*): "" is the root, "31" the first child of its third child.
 */
export interface KonigKnot {
  readonly id: string;
  readonly parent: string | null;
  readonly depth: number;
  /** Position among its siblings and how many siblings there are (for the layout). */
  readonly index: number;
  readonly siblings: number;
  /** `Infinity` when infinitely many knots lie above it. */
  readonly descendants: number;
  /** Whether the knot is a child of the current tip (the ones the player chooses from). */
  readonly isChoice: boolean;
}

/** Remaining height of a finite child (0 = a bare twig with nothing above it). */
const finiteHeight = (address: string, index: number) => hash(`${address}d${index}`) % 3;

const finiteBush = (
  address: string,
  height: number,
  parent: string,
  depth: number,
  index: number,
  siblings: number,
  isChoice: boolean
): KonigKnot[] => {
  const kids = finiteKids(address, height);
  const growKidBush = (kidIndex: number) =>
    finiteBush(kid(address, kidIndex), height - 1, address, depth + 1, kidIndex, kids, false);
  return [
    { id: address, parent, depth, index, siblings, descendants: finiteCount(address, height), isChoice },
    ...flatMap(times(kids), growKidBush),
  ];
};

const stepToInfiniteKid = (address: string) => kid(address, infiniteSpecification(address).infinite);

/** The id of the tip after `steps` correct choices: always the infinite child. */
export const tipAfter = (steps: number) => reduce(times(steps), stepToInfiniteKid, "");

/**
 * Everything visible after `steps` correct choices: the path, every child of a path knot, and the
 * whole (finite) bush above each finite child. The tip's infinite child shows as a bud.
 */
export function konigVisible(steps: number): KonigKnot[] {
  const walk = (
    address: string,
    depth: number,
    parent: string | null,
    index: number,
    siblings: number
  ): KonigKnot[] => {
    const specification = infiniteSpecification(address);
    const isTip = depth === steps;
    const self: KonigKnot = {
      id: address,
      parent,
      depth,
      index,
      siblings,
      descendants: Infinity,
      isChoice: depth === steps + 1,
    };
    if (depth > steps) return [self];
    const createKid = (index: number) =>
      index === specification.infinite
        ? walk(kid(address, index), depth + 1, address, index, specification.count)
        : finiteBush(
            kid(address, index),
            finiteHeight(address, index),
            address,
            depth + 1,
            index,
            specification.count,
            isTip
          );
    const kids = flatMap(times(specification.count), createKid);
    return [self, ...kids];
  };
  return walk("", 0, null, 0, 1);
}

/**
 * The fan of ℕ*: the root has a child for every n, and the n-th child carries a chain of n knots.
 * Infinite, but every branch is finite: the root is not finitely branching. Only the first `shown` are built.
 */
export function fanVisible(shown: number): KonigKnot[] {
  const root: KonigKnot = {
    id: "",
    parent: null,
    depth: 0,
    index: 0,
    siblings: 1,
    descendants: Infinity,
    isChoice: false,
  };
  const createChain = (index: number) => {
    const chainLength = index + 1;
    const createChainKnot = (otherIndex: number) => ({
      id: `${chainLength}${"1".repeat(otherIndex)}`,
      parent: otherIndex === 0 ? "" : `${chainLength}${"1".repeat(otherIndex - 1)}`,
      depth: otherIndex + 1,
      index: otherIndex === 0 ? index : 0,
      siblings: otherIndex === 0 ? shown : 1,
      descendants: chainLength - 1 - otherIndex,
      isChoice: otherIndex === 0,
    });
    return times(chainLength, createChainKnot);
  };
  const chains = flatMap(times(shown), createChain);
  return [root, ...chains];
}

/** The address of a knot as a sequence of child numbers (e.g. "312" → [3, 1, 2]). */
export const sequenceOf = (id: string) => {
  const readChildNumber = (index: number) => Number(id[index]);
  return times(id.length, readChildNumber);
};
