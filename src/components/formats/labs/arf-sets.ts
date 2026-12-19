import { join, map, max, range, sortBy, uniq, uniqBy } from "lodash-es";
import { match } from "ts-pattern";
import type { ArfFrac, ArfPairDef } from "@/data/schema/arith-reflections-lab";

/**
 * The numbers of the chapter as nested sets, down to the natural numbers (taken as given, not as sets).
 * An integer is a class of pairs of naturals, a rational a class of pairs of integers, a real a set of rationals
 * (a cut, given by its rule and a few sample members, each containing 0_ℚ); a pair is the set its definition
 * gives: the ordinary {{a}, {a, b}}, the mirrored ‖a, b‖ = {{b}, {a, b}}, or Wiener's {{{a}, ∅}, {{b}}}.
 */
export type ArfNum =
  | { kind: "nat"; n: number }
  | { kind: "int"; v: number }
  | { kind: "rat"; p: number; q: number }
  | { kind: "real"; id: string; nameTex: string; ruleTex: string; samples: ArfFrac[] };

export type ArfNode =
  | { kind: "num"; num: ArfNum }
  | { kind: "pair"; a: ArfNum; b: ArfNum }
  | { kind: "set"; members: ArfNode[] };

/** The members of a node: a few samples of an infinite set (`hasMore`), or every member of a finite one. */
export interface ArfChildren {
  readonly items: ArfNode[];
  readonly hasMore: boolean;
}

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** p/q in lowest terms with q > 0. */
export const lowest = (p: number, q: number): ArfFrac => {
  const g = gcd(p, q) || 1;
  const s = q < 0 ? -1 : 1;
  return { p: (s * p) / g + 0, q: (s * q) / g };
};

export const natN = (n: number): ArfNum => ({ kind: "nat", n });
export const intN = (v: number): ArfNum => ({ kind: "int", v });
export const ratN = (p: number, q: number): ArfNum => ({ kind: "rat", ...lowest(p, q) });
export const num = (n: ArfNum): ArfNode => ({ kind: "num", num: n });
const pair = (a: ArfNum, b: ArfNum): ArfNode => ({ kind: "pair", a, b });

/**
 * The rational the mirrored pairs build as p/q, named the way the ordinary pairs name that same set: since
 * ‖x, y‖ = ⟨y, x⟩, the mirrored integer v is the ordinary −v, and the mirrored p/q (p ≠ 0) is the ordinary q/p.
 */
export const mirroredRat = (p: number, q: number) => (p === 0 ? null : lowest(q, p));

/**
 * Canonical name of a number under a pair definition, the same for two numbers exactly when they are the same set.
 * Mirrored classes are named as the ordinary classes they coincide with; Wiener's never coincide with either.
 */
const numKey = (n: ArfNum, def: ArfPairDef): string =>
  match(n)
    .with({ kind: "nat" }, ({ n }) => `n${n}`)
    .with({ kind: "int" }, ({ v }) => (def === "wiener" ? `zw${v}` : `z${def === "swapped" ? -v + 0 : v}`))
    .with({ kind: "rat" }, ({ p, q }) => {
      const m = mirroredRat(p, q);
      if (def === "swapped") return m ? `q${m.p}/${m.q}` : "qs0";
      return `q${def === "wiener" ? "w" : ""}${p}/${q}`;
    })
    .with({ kind: "real" }, ({ id }) => `r${def}${id}`)
    .exhaustive();

/** The members of ⟨a, b⟩ under each definition. Equal members collapse (extensionality): ⟨0, 0⟩ = {{0}}. */
export function encodePair(def: ArfPairDef, a: ArfNum, b: ArfNum): ArfNode[] {
  const raw = match(def)
    .with("kuratowski", () => [plainSet([num(a)], def), plainSet([num(a), num(b)], def)])
    .with("swapped", () => [plainSet([num(b)], def), plainSet([num(a), num(b)], def)])
    .with("wiener", () => [plainSet([plainSet([num(a)], def), plainSet([], def)], def), plainSet([plainSet([num(b)], def)], def)])
    .exhaustive();
  return uniqBy(raw, (m) => nodeKey(m, def));
}

/** A finite set of nodes with repeats removed, kept in the order written. */
export const plainSet = (members: ArfNode[], def: ArfPairDef): ArfNode => ({ kind: "set", members: uniqBy(members, (m) => nodeKey(m, def)) });

/** A key that two nodes share exactly when they are the same set (or the same natural number). */
export function nodeKey(node: ArfNode, def: ArfPairDef): string {
  return match(node)
    .with({ kind: "num" }, ({ num }) => numKey(num, def))
    .with({ kind: "pair" }, ({ a, b }) => setKey(encodePair(def, a, b), def))
    .with({ kind: "set" }, ({ members }) => setKey(members, def))
    .exhaustive();
}

const setKey = (members: ArfNode[], def: ArfPairDef) => `{${join(sortBy(uniq(map(members, (m) => nodeKey(m, def)))), ",")}}`;

/** The canonical representative [max(v, 0), max(−v, 0)] of the integer v. */
export const intRep = (v: number) => ({ a: Math.max(v, 0), b: Math.max(-v, 0) });

/** Members of a node: an integer's first pairs ⟨a + k, b + k⟩, a rational's ⟨p, q⟩, ⟨2p, 2q⟩, ⟨−p, −q⟩, a cut's samples. */
export function childrenOf(node: ArfNode, def: ArfPairDef): ArfChildren {
  return match(node)
    .with({ kind: "num" }, ({ num: n }) =>
      match(n)
        .with({ kind: "nat" }, () => ({ items: [], hasMore: false }))
        .with({ kind: "int" }, ({ v }) => {
          const r = intRep(v);
          return { items: map(range(3), (k) => pair(natN(r.a + k), natN(r.b + k))), hasMore: true };
        })
        .with({ kind: "rat" }, ({ p, q }) => ({
          items: map([1, 2, -1], (k) => pair(intN(k * p), intN(k * q))),
          hasMore: true,
        }))
        .with({ kind: "real" }, ({ samples }) => ({ items: map(samples, ({ p, q }) => num(ratN(p, q))), hasMore: true }))
        .exhaustive()
    )
    .with({ kind: "pair" }, ({ a, b }) => ({ items: encodePair(def, a, b), hasMore: false }))
    .with({ kind: "set" }, ({ members }) => ({ items: members, hasMore: false }))
    .exhaustive();
}

/** How many braces stand between a node and the natural numbers (a natural: 0; ∅ and {7}: 1). */
export function depthOf(node: ArfNode, def: ArfPairDef): number {
  if (node.kind === "num" && node.num.kind === "nat") return 0;
  return 1 + (max(map(childrenOf(node, def).items, (c) => depthOf(c, def))) ?? 0);
}

/** The kind of object a node is, for its layer's caption. */
export const kindOf = (node: ArfNode) =>
  match(node)
    .with({ kind: "num" }, ({ num }) => num.kind)
    .with({ kind: "pair" }, () => "pair" as const)
    .with({ kind: "set" }, ({ members }) => (members.length === 0 ? ("empty" as const) : ("set" as const)))
    .exhaustive();

/** The path of first members from a node down to the bottom (a natural number or ∅). */
export const firstPath = (node: ArfNode, def: ArfPairDef): number[] =>
  childrenOf(node, def).items.length === 0 ? [] : [0, ...firstPath(childrenOf(node, def).items[0], def)];

/** The layers along a path of member indices (an index past the end stops the walk). */
export function walk(root: ArfNode, path: number[], def: ArfPairDef): ArfNode[] {
  const step = (acc: ArfNode[], i: number, k: number): ArfNode[] => {
    const next = acc.length === k + 1 ? childrenOf(acc[k], def).items[i] : undefined;
    return next ? [...acc, next] : acc;
  };
  return path.reduce(step, [root]);
}
