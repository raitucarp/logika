import { head, map, range, reduce } from "lodash-es";
import type { SchroederBernsteinFleet, SchroederBernsteinRule } from "@/data/schema/schroder-lab";
import { sameElement, type Element } from "./schroeder-bernstein-math";
import { apply, preimages } from "./schroeder-bernstein-rules";

/** Two fleets and a one-to-one berthing each way: f takes Ternate's boats (A) to Tidore (B), g takes Tidore's to Ternate. */
export interface SchroederBernsteinLink {
  readonly ternate: SchroederBernsteinFleet;
  readonly tidore: SchroederBernsteinFleet;
  readonly forthRule: SchroederBernsteinRule;
  readonly backRule: SchroederBernsteinRule;
}

export type SchroederBernsteinSide = "ternate" | "tidore";

/** A boat on a chain, and which island it belongs to. */
export interface SchroederBernsteinNode {
  readonly side: SchroederBernsteinSide;
  readonly element: Element;
}

/** Where a chain begins when followed back: at a Ternate boat, at a Tidore boat, nowhere (it cycles), or never. */
export type SchroederBernsteinChainKind = "startTernate" | "startTidore" | "cycle" | "endless";

export interface SchroederBernsteinTrace {
  readonly kind: SchroederBernsteinChainKind;
  /** The boat itself, then the boat that berths on it, then the one before, …, back to the start (or `depth` steps). */
  readonly path: SchroederBernsteinNode[];
}

/** The boat that berths on this one: a Tidore boat b with g(b) = a, or a Ternate boat a with f(a) = b. */
export const parentOf = (
  { backRule, tidore, forthRule, ternate }: SchroederBernsteinLink,
  { side, element }: SchroederBernsteinNode
): SchroederBernsteinNode | null => {
  const back = side === "ternate" ? preimages(backRule, tidore, element) : preimages(forthRule, ternate, element);
  const parent = head(back);
  return parent === undefined ? null : { side: side === "ternate" ? "tidore" : "ternate", element: parent };
};

/** The boat this one berths on: f(a) for a Ternate boat, g(b) for a Tidore boat. */
export const childOf = (
  { forthRule, backRule }: SchroederBernsteinLink,
  { side, element }: SchroederBernsteinNode
): SchroederBernsteinNode =>
  side === "ternate"
    ? { side: "tidore", element: apply(forthRule, element) }
    : { side: "ternate", element: apply(backRule, element) };

const same = ({ side, element }: SchroederBernsteinNode, y: SchroederBernsteinNode) =>
  side === y.side && sameElement(element, y.element);

/**
 * Follows a boat's chain back across the strait. With f and g one-to-one each boat has at most one parent, so a
 * chain that returns to any boat returns to the boat it started from: that is a cycle.
 */
export function traceBack(
  link: SchroederBernsteinLink,
  start: SchroederBernsteinNode,
  depth: number
): SchroederBernsteinTrace {
  const walk = (node: SchroederBernsteinNode, path: SchroederBernsteinNode[]): SchroederBernsteinTrace => {
    const parent = parentOf(link, node);
    if (parent === null) return { kind: node.side === "ternate" ? "startTernate" : "startTidore", path };
    if (same(parent, start)) return { kind: "cycle", path };
    if (path.length > depth) return { kind: "endless", path };
    return walk(parent, [...path, parent]);
  };
  return walk(start, [start]);
}

/** The next `steps` boats forward along the chain (f, then g, then f, …). */
export const forward = (
  link: SchroederBernsteinLink,
  start: SchroederBernsteinNode,
  steps: number
): SchroederBernsteinNode[] => {
  const addNextBoat = (accumulator: SchroederBernsteinNode[]) => [
    ...accumulator,
    childOf(link, accumulator[accumulator.length - 1]),
  ];
  return reduce(range(steps), addNextBoat, [start]).slice(1);
};

/** The berthing h : A → B built from f and g: a boat on a chain that starts at Tidore goes where g came from, every other boat goes by f. */
export function heightOf(link: SchroederBernsteinLink, element: Element, depth: number) {
  const trace = traceBack(link, { side: "ternate", element }, depth);
  const isViaBackRule = trace.kind === "startTidore";
  const origin = isViaBackRule ? head(preimages(link.backRule, link.tidore, element)) : undefined;
  return {
    firstElement: element,
    secondElement: origin ?? apply(link.forthRule, element),
    isBackwardLink: isViaBackRule,
    kind: trace.kind,
  };
}

/** The Ternate boat that h sends to berth b (exact): g(b) if b's chain starts at Tidore, else the boat f sends there. */
export function heightBack(link: SchroederBernsteinLink, element: Element, depth: number): Element {
  const trace = traceBack(link, { side: "tidore", element }, depth);
  const origin = trace.kind === "startTidore" ? undefined : head(preimages(link.forthRule, link.ternate, element));
  return origin ?? apply(link.backRule, element);
}

/** The chain kind of every boat in a list. */
export const kindsOf = (
  link: SchroederBernsteinLink,
  side: SchroederBernsteinSide,
  boats: Element[],
  depth: number
) => {
  const readBoatKind = (boat: Element) => traceBack(link, { side, element: boat }, depth).kind;
  return map(boats, readBoatKind);
};
