import { head, map, range, reduce } from "lodash-es";
import type { SbnFleet, SbnRule } from "@/data/schema/schroder-lab";
import { sameElem, type Elem } from "./sbn-math";
import { apply, preimages } from "./sbn-rules";

/** Two fleets and a one-to-one berthing each way: f takes Ternate's boats (A) to Tidore (B), g takes Tidore's to Ternate. */
export interface SbnLink {
  readonly ternate: SbnFleet;
  readonly tidore: SbnFleet;
  readonly f: SbnRule;
  readonly g: SbnRule;
}

export type SbnSide = "ternate" | "tidore";

/** A boat on a chain, and which island it belongs to. */
export interface SbnNode {
  readonly side: SbnSide;
  readonly e: Elem;
}

/** Where a chain begins when followed back: at a Ternate boat, at a Tidore boat, nowhere (it cycles), or never. */
export type SbnChainKind = "startTernate" | "startTidore" | "cycle" | "endless";

export interface SbnTrace {
  readonly kind: SbnChainKind;
  /** The boat itself, then the boat that berths on it, then the one before, …, back to the start (or `depth` steps). */
  readonly path: SbnNode[];
}

/** The boat that berths on this one: a Tidore boat b with g(b) = a, or a Ternate boat a with f(a) = b. */
export const parentOf = ({ g, tidore, f, ternate }: SbnLink, { side, e }: SbnNode): SbnNode | null => {
  const back = side === "ternate" ? preimages(g, tidore, e) : preimages(f, ternate, e);
  const p = head(back);
  return p === undefined ? null : { side: side === "ternate" ? "tidore" : "ternate", e: p };
};

/** The boat this one berths on: f(a) for a Ternate boat, g(b) for a Tidore boat. */
export const childOf = ({ f, g }: SbnLink, { side, e }: SbnNode): SbnNode =>
  side === "ternate" ? { side: "tidore", e: apply(f, e) } : { side: "ternate", e: apply(g, e) };

const same = ({ side, e }: SbnNode, y: SbnNode) => side === y.side && sameElem(e, y.e);

/**
 * Follows a boat's chain back across the strait. With f and g one-to-one each boat has at most one parent, so a
 * chain that returns to any boat returns to the boat it started from: that is a cycle.
 */
export function traceBack(link: SbnLink, start: SbnNode, depth: number): SbnTrace {
  const walk = (node: SbnNode, path: SbnNode[]): SbnTrace => {
    const parent = parentOf(link, node);
    if (parent === null) return { kind: node.side === "ternate" ? "startTernate" : "startTidore", path };
    if (same(parent, start)) return { kind: "cycle", path };
    if (path.length > depth) return { kind: "endless", path };
    return walk(parent, [...path, parent]);
  };
  return walk(start, [start]);
}

/** The next `steps` boats forward along the chain (f, then g, then f, …). */
export const forward = (link: SbnLink, start: SbnNode, steps: number): SbnNode[] =>
  reduce(range(steps), (acc: SbnNode[]) => [...acc, childOf(link, acc[acc.length - 1])], [start]).slice(1);

/** The berthing h : A → B built from f and g: a boat on a chain that starts at Tidore goes where g came from, every other boat goes by f. */
export function hOf(link: SbnLink, a: Elem, depth: number) {
  const trace = traceBack(link, { side: "ternate", e: a }, depth);
  const isViaG = trace.kind === "startTidore";
  const origin = isViaG ? head(preimages(link.g, link.tidore, a)) : undefined;
  return { a, b: origin ?? apply(link.f, a), isViaG, kind: trace.kind };
}

/** The Ternate boat that h sends to berth b (exact): g(b) if b's chain starts at Tidore, else the boat f sends there. */
export function hBack(link: SbnLink, b: Elem, depth: number): Elem {
  const trace = traceBack(link, { side: "tidore", e: b }, depth);
  const origin = trace.kind === "startTidore" ? undefined : head(preimages(link.f, link.ternate, b));
  return origin ?? apply(link.g, b);
}

/** The chain kind of every boat in a list. */
export const kindsOf = (link: SbnLink, side: SbnSide, boats: Elem[], depth: number) =>
  map(boats, (e) => traceBack(link, { side, e }, depth).kind);
