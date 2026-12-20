import { constant, filter, flatMap, fromPairs, join, map, range, some, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { Tree } from "./tree";
import type { Base } from "./types";

/**
 * Address trees: a knot is a finite string, its parent the string without
 * its last symbol, and s ⊑ t when s is an initial part of t. Knot ids carry
 * an "s" prefix so the empty string (the root) has a name too.
 */

export const idOf = (address: string) => `s${address}`;
export const addressOf = (id: string) => id.slice(1);

const whenBinary = () => ["0", "1"];
const whenNaturalSymbols = () => ["1", "2", "3"];

/** Symbols a knot may grow: 0 and 1, or the first three of ℕ (the rest is "…"). */
export const symbolsOf = (base: Base) =>
  match(base).with("binary", whenBinary).with("nat", whenNaturalSymbols).exhaustive();

/** In-world name: "101" or Λ; ⟨1,2⟩ or ⟨⟩. */
export const addressLabel = (base: Base, address: string) => {
  const whenNaturalLabel = () => `⟨${join(address.split(""), ",")}⟩`;
  return match(base)
    .with("binary", constant(address || "Λ"))
    .with("nat", whenNaturalLabel)
    .exhaustive();
};

/** Every initial part of the address, the empty one included. */
export const prefixes = (address: string) => {
  const createPrefix = (index: number) => address.slice(0, index);
  return map(range(address.length + 1), createPrefix);
};

/** The smallest subtree carrying every order: closed under ⊑. */
export const closureOf = (orders: string[]) => uniq(flatMap(orders, prefixes));

/** A twig toward `addr` is useful when addr ⊑ some order. */
export const useful = (orders: string[], address: string) => {
  const isPrefixOfOrder = (order: string) => order.startsWith(address);
  return some(orders, isPrefixOfOrder);
};

export const minTwigs = (orders: string[]) => closureOf(orders).length - 1;

/** Successor addresses a grown knot may still sprout (within the shown depth). */
export const budsOf = (base: Base, depth: number, grown: string[]) => {
  const isLengthBelowDepth = (address: string) => address.length < depth;
  const listUngrownBuds = (address: string) => {
    const appendSymbol = (symbol: string) => address + symbol;
    const isUngrownBud = (bud: string) => !grown.includes(bud);
    return filter(map(symbolsOf(base), appendSymbol), isUngrownBud);
  };
  return flatMap(filter(grown, isLengthBelowDepth), listUngrownBuds);
};

const toParentEntry = (address: string): [string, string | null] => [
  idOf(address),
  address === "" ? null : idOf(address.slice(0, -1)),
];

/** The grown addresses as a tree model. */
export const addressTree = (base: Base, grown: string[]): Tree => {
  const toLabelEntry = (address: string): [string, string] => [idOf(address), addressLabel(base, address)];
  return {
    ids: map(grown, idOf),
    parent: fromPairs(map(grown, toParentEntry)),
    label: fromPairs(map(grown, toLabelEntry)),
  };
};
