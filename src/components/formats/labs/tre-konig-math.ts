import { flatMap, reduce, sum, times } from "lodash-es";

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

/** Murmur's final mix, so neighbouring strings give unrelated low bits. */
const mix = (h: number) => {
  const a = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  const b = Math.imul(a ^ (a >>> 13), 0xc2b2ae35);
  return (b ^ (b >>> 16)) >>> 0;
};

/** FNV-1a + mix: a stable pseudo-random number from a string, so the banyan looks the same on every visit. */
const hash = (s: string) => mix(reduce(s, (h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261));

/** An infinite knot has two or three children; exactly one of them (0-based index) is infinite again. */
const infiniteSpec = (s: string) => {
  const count = 2 + (hash(`${s}k`) % 2);
  return { count, infinite: hash(`${s}i`) % count };
};

/** Address of the i-th child (0-based i): children are numbered 1, 2, 3 in birth order. */
const kid = (s: string, i: number) => `${s}${i + 1}`;

/** Remaining height of a finite child (0 = a bare twig with nothing above it). */
const finiteHeight = (s: string, i: number) => hash(`${s}d${i}`) % 3;

/** A finite knot of height h > 0 has one or two children, each of height h − 1. */
const finiteKids = (s: string, h: number) => (h === 0 ? 0 : 1 + (hash(`${s}f`) % 2));

const finiteCount = (s: string, h: number): number =>
  sum(times(finiteKids(s, h), (i) => 1 + finiteCount(kid(s, i), h - 1)));

const finiteBush = (s: string, h: number, parent: string, depth: number, index: number, siblings: number, isChoice: boolean): KonigKnot[] => {
  const kids = finiteKids(s, h);
  return [
    { id: s, parent, depth, index, siblings, descendants: finiteCount(s, h), isChoice },
    ...flatMap(times(kids), (i) => finiteBush(kid(s, i), h - 1, s, depth + 1, i, kids, false)),
  ];
};

/** The id of the tip after `steps` correct choices: always the infinite child. */
export const tipAfter = (steps: number) =>
  reduce(times(steps), (s) => kid(s, infiniteSpec(s).infinite), "");

/**
 * Everything visible after `steps` correct choices: the path, every child of a path knot, and the
 * whole (finite) bush above each finite child. The tip's infinite child shows as a bud.
 */
export function konigVisible(steps: number): KonigKnot[] {
  const walk = (s: string, depth: number, parent: string | null, index: number, siblings: number): KonigKnot[] => {
    const spec = infiniteSpec(s);
    const isTip = depth === steps;
    const self: KonigKnot = { id: s, parent, depth, index, siblings, descendants: Infinity, isChoice: depth === steps + 1 };
    if (depth > steps) return [self];
    const kids = flatMap(times(spec.count), (i) =>
      i === spec.infinite
        ? walk(kid(s, i), depth + 1, s, i, spec.count)
        : finiteBush(kid(s, i), finiteHeight(s, i), s, depth + 1, i, spec.count, isTip)
    );
    return [self, ...kids];
  };
  return walk("", 0, null, 0, 1);
}

/**
 * The fan of ℕ*: the root has a child for every n, and the n-th child carries a chain of n knots.
 * Infinite, but every branch is finite: the root is not finitely branching. Only the first `shown` are built.
 */
export function fanVisible(shown: number): KonigKnot[] {
  const root: KonigKnot = { id: "", parent: null, depth: 0, index: 0, siblings: 1, descendants: Infinity, isChoice: false };
  const chains = flatMap(times(shown), (k) => {
    const n = k + 1;
    return times(n, (j) => ({
      id: `${n}${"1".repeat(j)}`,
      parent: j === 0 ? "" : `${n}${"1".repeat(j - 1)}`,
      depth: j + 1,
      index: j === 0 ? k : 0,
      siblings: j === 0 ? shown : 1,
      descendants: n - 1 - j,
      isChoice: j === 0,
    }));
  });
  return [root, ...chains];
}

/** The address of a knot as a sequence of child numbers (e.g. "312" → [3, 1, 2]). */
export const sequenceOf = (id: string) => times(id.length, (i) => Number(id[i]));
