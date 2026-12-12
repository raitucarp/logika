import { filter, find, flatMap, fromPairs, includes, isEmpty, map, max, mean, range, reduce, some, times } from "lodash-es";
import { match } from "ts-pattern";
import type { TreesLink, TreesShapeSource } from "@/data/schema/trees-lab";

/** A finite tree given by its knots and the lines from each parent up to its children (the successors). */
export interface TreeShape {
  /** `label` is drawn inside the knot (short), `name` is used in the lists beside the drawing. */
  nodes: { id: string; label: string; name: string }[];
  links: TreesLink[];
}

/** Every 0/1 string of length at most `depth`, ordered by extension; the empty string is the root. */
export function binaryShape(depth: number, emptyLabel: string): TreeShape {
  const strings = flatMap(range(depth + 1), (len) =>
    times(2 ** len, (k) => (len === 0 ? "" : k.toString(2).padStart(len, "0")))
  );
  const idOf = (s: string) => `s${s}`;
  return {
    nodes: map(strings, (s) => ({ id: idOf(s), label: s === "" ? emptyLabel : s, name: s === "" ? emptyLabel : s })),
    links: flatMap(filter(strings, (s) => s.length < depth), (s) => map(["0", "1"], (b) => ({ from: idOf(s), to: idOf(s + b) }))),
  };
}

export const shapeFrom = (source: TreesShapeSource, emptyLabel: string): TreeShape =>
  match(source)
    .with({ kind: "links" }, ({ nodes, links }) => ({ nodes: map(nodes, (n) => ({ id: n.id, label: n.id, name: n.name })), links }))
    .with({ kind: "binary" }, ({ depth }) => binaryShape(depth, emptyLabel))
    .exhaustive();

export const childrenOf = (t: TreeShape, x: string) => map(filter(t.links, { from: x }), "to");
export const parentOf = (t: TreeShape, x: string) => find(t.links, { to: x })?.from ?? null;
export const rootOf = (t: TreeShape) => find(t.nodes, (n) => parentOf(t, n.id) === null)?.id ?? "";

/** The chain {y : y ≤ x}, listed from the root up to x itself. */
export function ancestorsOf(t: TreeShape, x: string): string[] {
  const up = (y: string, acc: string[]): string[] => {
    const p = parentOf(t, y);
    return p === null || includes(acc, p) ? acc : up(p, [p, ...acc]);
  };
  return up(x, [x]);
}

/** Every y with x < y: the knots that can be reached by climbing from x. */
export const descendantsOf = (t: TreeShape, x: string): string[] =>
  flatMap(childrenOf(t, x), (c) => [c, ...descendantsOf(t, c)]);

/** In a finite tree the branches (maximal chains) run from the root to a knot with no successor. */
export const branchesOf = (t: TreeShape): string[][] =>
  map(filter(t.nodes, (n) => isEmpty(childrenOf(t, n.id))), (leaf) => ancestorsOf(t, leaf.id));

export const branchesThrough = (t: TreeShape, x: string) => filter(branchesOf(t), (b) => includes(b, x));

export const maxBranching = (t: TreeShape) => max(map(t.nodes, (n) => childrenOf(t, n.id).length)) ?? 0;

export interface TreeSpot {
  /** Horizontal slot: leaves get 0, 1, 2… from left to right; a parent sits above the middle of its children. */
  slot: number;
  depth: number;
}

/** Classic tidy layout: leaves in depth-first order, each inner knot centred over its children. */
export function treeLayout(t: TreeShape): { spots: Record<string, TreeSpot>; slots: number; depth: number } {
  const place = (x: string, depth: number, next: number): { spots: [string, TreeSpot][]; next: number } => {
    const kids = childrenOf(t, x);
    if (isEmpty(kids)) return { spots: [[x, { slot: next, depth }]], next: next + 1 };
    const done = reduce(
      kids,
      (acc: { spots: [string, TreeSpot][]; next: number; mine: number[] }, k) => {
        const sub = place(k, depth + 1, acc.next);
        return { spots: [...acc.spots, ...sub.spots], next: sub.next, mine: [...acc.mine, sub.spots[0][1].slot] };
      },
      { spots: [], next, mine: [] }
    );
    return { spots: [[x, { slot: mean(done.mine), depth }], ...done.spots], next: done.next };
  };
  const all = place(rootOf(t), 0, 0);
  const spots = fromPairs(all.spots);
  return { spots, slots: all.next, depth: max(map(Object.values(spots), "depth")) ?? 0 };
}

/** True when the picked knot lies on the line from u up to v of a highlighted branch. */
export const onBranch = (branch: string[], l: TreesLink) => includes(branch, l.from) && includes(branch, l.to);

export const anyBranchUses = (branches: string[][], l: TreesLink) => some(branches, (b) => onBranch(b, l));
