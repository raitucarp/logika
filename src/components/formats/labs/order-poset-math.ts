import { filter, find, flatMap, fromPairs, groupBy, map, max, range, some } from "lodash-es";
import { match } from "ts-pattern";
import type { Poset, PosetNode } from "./order-poset-families";

export type Comparison = "same" | "below" | "above" | "incomparable";

export const less = (poset: Poset, x: string, y: string) => x !== y && poset.lessOrEqual(x, y);

const whenSame = () => "same" as const;
const whenBelow = () => "below" as const;
const whenAbove = () => "above" as const;
const otherwiseIncomparable = () => "incomparable" as const;

export const compare = (poset: Poset, x: string, y: string): Comparison =>
  match({ isSame: x === y, isBelow: poset.lessOrEqual(x, y), isAbove: poset.lessOrEqual(y, x) })
    .with({ isSame: true }, whenSame)
    .with({ isBelow: true }, whenBelow)
    .with({ isAbove: true }, whenAbove)
    .otherwise(otherwiseIncomparable);

/** Cover pairs [x, y]: x < y with nothing strictly between them (the lines of a Hasse diagram). */
export const covers = (poset: Poset): [string, string][] => {
  const ids = map(poset.nodes, "id");
  const pairWithCovers = (x: string) => {
    const isDirectlyAbove = (y: string) => {
      const liesStrictlyBetween = (z: string) => less(poset, x, z) && less(poset, z, y);
      return less(poset, x, y) && !some(ids, liesStrictlyBetween);
    };
    const createCoverPair = (y: string): [string, string] => [x, y];
    return map(filter(ids, isDirectlyAbove), createCoverPair);
  };
  return flatMap(ids, pairWithCovers);
};

/** Height of each member: the length of the longest strict chain that ends at it. */
export function ranks(poset: Poset): Record<string, number> {
  const ids = map(poset.nodes, "id");
  const memo = new Map<string, number>();
  const rankOf = (x: string): number => {
    const known = memo.get(x);
    if (known !== undefined) return known;
    const isBelowRankedMember = (z: string) => less(poset, z, x);
    const rank = (max(map(filter(ids, isBelowRankedMember), rankOf)) ?? -1) + 1;
    memo.set(x, rank);
    return rank;
  };
  const createRank = (x: string): [string, number] => [x, rankOf(x)];
  return fromPairs(map(ids, createRank));
}

/** Number of pairs ⟨x, y⟩ in the order; the strict version drops the n loops. */
export const pairCount = (poset: Poset, isStrict: boolean) => {
  const pairWithEveryNode = ({ id }: PosetNode) => {
    const createNodePair = (y: PosetNode) => [id, y.id];
    return map(poset.nodes, createNodePair);
  };
  const isOrderedPair = ([x, y]: string[]) => (isStrict ? less(poset, x, y) : poset.lessOrEqual(x, y));
  return filter(flatMap(poset.nodes, pairWithEveryNode), isOrderedPair).length;
};

export const strictlyAbove = (poset: Poset, x: string) => {
  const isAboveMember = ({ id }: PosetNode) => less(poset, x, id);
  return filter(poset.nodes, isAboveMember);
};
export const strictlyBelow = (poset: Poset, x: string) => {
  const isBelowMember = ({ id }: PosetNode) => less(poset, id, x);
  return filter(poset.nodes, isBelowMember);
};
export const incomparableWith = (poset: Poset, x: string) => {
  const isIncomparableWithMember = ({ id }: PosetNode) => compare(poset, x, id) === "incomparable";
  return filter(poset.nodes, isIncomparableWithMember);
};

/** The first pair that neither way compares, or `null` when the order is linear. */
export function firstIncomparable(poset: Poset): [PosetNode, PosetNode] | null {
  const createPair = (x: PosetNode, index: number) => {
    const pairWithLaterNode = (y: PosetNode): [PosetNode, PosetNode] => [x, y];
    return map(poset.nodes.slice(index + 1), pairWithLaterNode);
  };
  const pairs = flatMap(poset.nodes, createPair);
  const isIncomparablePair = ([x, y]: [PosetNode, PosetNode]) => compare(poset, x.id, y.id) === "incomparable";
  return find(pairs, isIncomparablePair) ?? null;
}

/** Members grouped by height, lowest level first, each level in listing order. */
export const levels = (poset: Poset): PosetNode[][] => {
  const rankById = ranks(poset);
  const readRank = ({ id }: PosetNode) => rankById[id];
  const grouped = groupBy(poset.nodes, readRank);
  const readLevel = (index: number) => grouped[index] ?? [];
  return map(range(0, (max(Object.values(rankById)) ?? 0) + 1), readLevel);
};

/** Fills `{{key}}` slots of a wording template. */
export const fillTemplate = (template: string, slots: Record<string, string>) => {
  const fillSlot = (_: string, key: string) => slots[key] ?? key;
  return template.replace(/\{\{(\w+)\}\}/g, fillSlot);
};
