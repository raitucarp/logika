import { filter, flatMap, fromPairs, join, map, range, some, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { Tree } from "./tree";
import type { Base } from "./types";

/**
 * Address trees: a knot is a finite string, its parent the string without
 * its last symbol, and s ⊑ t when s is an initial part of t. Knot ids carry
 * an "s" prefix so the empty string (the root) has a name too.
 */

export const idOf = (addr: string) => `s${addr}`;
export const addrOf = (id: string) => id.slice(1);

/** Symbols a knot may grow: 0 and 1, or the first three of ℕ (the rest is "…"). */
export const symbolsOf = (base: Base) =>
  match(base)
    .with("binary", () => ["0", "1"])
    .with("nat", () => ["1", "2", "3"])
    .exhaustive();

/** In-world name: "101" or Λ; ⟨1,2⟩ or ⟨⟩. */
export const addrLabel = (base: Base, addr: string) =>
  match(base)
    .with("binary", () => addr || "Λ")
    .with("nat", () => `⟨${join(addr.split(""), ",")}⟩`)
    .exhaustive();

/** Every initial part of the address, the empty one included. */
export const prefixes = (addr: string) => map(range(addr.length + 1), (n) => addr.slice(0, n));

/** The smallest subtree carrying every order: closed under ⊑. */
export const closureOf = (orders: string[]) => uniq(flatMap(orders, prefixes));

/** A twig toward `addr` is useful when addr ⊑ some order. */
export const useful = (orders: string[], addr: string) => some(orders, (order) => order.startsWith(addr));

export const minTwigs = (orders: string[]) => closureOf(orders).length - 1;

/** Successor addresses a grown knot may still sprout (within the shown depth). */
export const budsOf = (base: Base, depth: number, grown: string[]) =>
  flatMap(
    filter(grown, (a) => a.length < depth),
    (a) => filter(map(symbolsOf(base), (s) => a + s), (b) => !grown.includes(b))
  );

/** The grown addresses as a tree model. */
export const addressTree = (base: Base, grown: string[]): Tree => ({
  ids: map(grown, idOf),
  parent: fromPairs(map(grown, (a) => [idOf(a), a === "" ? null : idOf(a.slice(0, -1))])),
  label: fromPairs(map(grown, (a) => [idOf(a), addrLabel(base, a)])),
});
