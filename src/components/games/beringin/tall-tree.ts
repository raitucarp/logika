import { every, flatMap, fromPairs, groupBy, isNumber, last, map, mapValues, max, min, range, reduce, some, sortBy, values } from "lodash-es";
import { BUD, GAP, type Rect } from "./tall-parts";
import { labelW, smallestScale, tiersOf } from "./tiers";
import { depthOf, kidsOf, rootOf, type Tree } from "./tree";

/**
 * Knot rows of a tall banyan: the column scale and the label tier of every
 * knot, so that a row never needs more than a set number of tiers, and a
 * check that no two labels (or a label and a bud) overlap.
 */

export interface Node {
  readonly id: string;
  readonly col: number;
  readonly depth: number;
  readonly text: string;
}

/** Column scale and tiers so that no row needs more than `limit` tiers. */
export function rowsOf(nodes: Node[], lh: number, limit: number) {
  const byDepth = values(groupBy(nodes, "depth"));
  const tiersAt = (s: number): Record<string, number> =>
    fromPairs(flatMap(byDepth, (row) => map(tiersOf(map(row, ({ col, text }) => ({ x: col * s, w: labelW(text, lh) })), GAP), (t, index) => [row[index].id, t])));
  const fits = (s: number) => {
    const tiers = tiersAt(s);
    return every(nodes, ({ id }) => tiers[id] < limit);
  };
  const gaps = flatMap(byDepth, (row) => {
    const xs = sortBy(map(row, "col"));
    return xs.slice(1).map((x, index) => x - xs[index]);
  });
  const least = Math.max(0.01, min(gaps) ?? 1);
  const lo = (2 * BUD + GAP) / least;
  const widest = max(map(nodes, ({ text }) => labelW(text, lh))) ?? 1;
  const s = nodes.length === 0 || fits(lo) ? lo : smallestScale(lo, (widest + GAP) / least + lo, fits);
  return { s, tiers: tiersAt(s) };
}

interface Shape {
  readonly x: Record<string, number>;
  /** Left and right ends of the subtree on each level below its top. */
  readonly l: number[];
  readonly r: number[];
}

const shifted = (shape: Shape, by: number): Shape => ({ x: mapValues(shape.x, (x) => x + by), l: map(shape.l, (x) => x + by), r: map(shape.r, (x) => x + by) });

/** Subtrees side by side as close as their outlines allow, each parent centred over its children. */
export function packTree(tree: Tree, half: (id: string) => number): Record<string, number> {
  const place = (id: string): Shape => {
    const own = half(id);
    const kids = map(kidsOf(tree, id), place);
    if (!kids.length) return { x: { [id]: 0 }, l: [-own], r: [own] };
    const row = reduce(kids.slice(1), (acc, shape) => {
      const { l } = acc;
      const by = max(map(range(Math.min(acc.r.length, shape.l.length)), (d) => acc.r[d] - shape.l[d])) ?? 0;
      const currentShape = shifted(shape, by);
      const deep = range(Math.max(l.length, currentShape.l.length));
      return { x: { ...acc.x, ...currentShape.x }, l: map(deep, (d) => min([l[d], currentShape.l[d]].filter(isNumber)) ?? 0), r: map(deep, (d) => max([acc.r[d], currentShape.r[d]].filter(isNumber)) ?? 0) };
    }, kids[0]);
    const ids = kidsOf(tree, id);
    const mid = (row.x[ids[0]] + row.x[last(ids) ?? ids[0]]) / 2;
    const otherShape = shifted(row, -mid);
    return { x: { ...otherShape.x, [id]: 0 }, l: [-own, ...otherShape.l], r: [own, ...otherShape.r] };
  };
  const all = place(rootOf(tree));
  return shifted(all, -((min(all.l) ?? 0) + (max(all.r) ?? 0)) / 2).x;
}

const packs = new Map<string, { x: Record<string, number>; tiers: Record<string, number> }>();

/** Packed knot columns of a tarombo whose crowded rows may stack names in up to `limit` tiers (remembered per shape). */
export function familyRows(tree: Tree, lh: number, limit: number, tagged: string[]) {
  const { parent, label, ids } = tree;
  const key = JSON.stringify([parent, label, lh, limit, tagged]);
  const known = packs.get(key);
  if (known) return known;
  const w = (id: string) => labelW(label[id] ?? id, lh);
  const rows = values(groupBy(ids, (id) => depthOf(tree, id)));
  const at = (phi: number) => packTree(tree, (id) => Math.max(BUD, (phi * w(id)) / 2) + GAP / 2);
  const tiersFor = (x: Record<string, number>): Record<string, number> =>
    fromPairs(flatMap(rows, (row) => map(tiersOf(map(row, (id) => ({ x: x[id], w: w(id), h: tagged.includes(id) ? 2 : 1 })), GAP * 0.9), (k, index) => [row[index], k])));
  const top = Math.max(limit, tagged.length ? 2 : 1);
  const ok = (phi: number) => {
    const tiers = tiersFor(at(phi));
    return every(ids, (id) => tiers[id] + (tagged.includes(id) ? 2 : 1) <= top);
  };
  const phi = ok(0.3) ? 0.3 : smallestScale(0.3, 1.05, ok);
  const x = at(phi);
  const out = { x, tiers: tiersFor(x) };
  packs.set(key, out);
  return out;
}

export const meets = ({ x0, x1, y0, y1 }: Rect, otherRect: Rect, pad: number) => x0 < otherRect.x1 + pad && otherRect.x0 < x1 + pad && y0 < otherRect.y1 + pad && otherRect.y0 < y1 + pad;

/** True when two text rects, or a text rect and a solid one, overlap (solid pairs may touch). */
export const clash = (rects: Rect[], pad = 0.02) =>
  some(rects, (rect, index) => some(rects.slice(index + 1), (candidateRect) => (rect.hasText || candidateRect.hasText) && meets(rect, candidateRect, pad)));
