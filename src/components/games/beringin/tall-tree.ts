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
  id: string;
  col: number;
  depth: number;
  text: string;
}

/** Column scale and tiers so that no row needs more than `limit` tiers. */
export function rowsOf(nodes: Node[], lh: number, limit: number) {
  const byDepth = values(groupBy(nodes, "depth"));
  const tiersAt = (s: number): Record<string, number> =>
    fromPairs(flatMap(byDepth, (row) => map(tiersOf(map(row, (n) => ({ x: n.col * s, w: labelW(n.text, lh) })), GAP), (t, i) => [row[i].id, t])));
  const fits = (s: number) => {
    const t = tiersAt(s);
    return every(nodes, (n) => t[n.id] < limit);
  };
  const gaps = flatMap(byDepth, (row) => {
    const xs = sortBy(map(row, "col"));
    return xs.slice(1).map((x, i) => x - xs[i]);
  });
  const least = Math.max(0.01, min(gaps) ?? 1);
  const lo = (2 * BUD + GAP) / least;
  const widest = max(map(nodes, (n) => labelW(n.text, lh))) ?? 1;
  const s = nodes.length === 0 || fits(lo) ? lo : smallestScale(lo, (widest + GAP) / least + lo, fits);
  return { s, tiers: tiersAt(s) };
}

interface Shape {
  x: Record<string, number>;
  /** Left and right ends of the subtree on each level below its top. */
  l: number[];
  r: number[];
}

const shifted = (s: Shape, by: number): Shape => ({ x: mapValues(s.x, (x) => x + by), l: map(s.l, (x) => x + by), r: map(s.r, (x) => x + by) });

/** Subtrees side by side as close as their outlines allow, each parent centred over its children. */
export function packTree(t: Tree, half: (id: string) => number): Record<string, number> {
  const place = (id: string): Shape => {
    const own = half(id);
    const kids = map(kidsOf(t, id), place);
    if (!kids.length) return { x: { [id]: 0 }, l: [-own], r: [own] };
    const row = reduce(kids.slice(1), (acc, k) => {
      const by = max(map(range(Math.min(acc.r.length, k.l.length)), (d) => acc.r[d] - k.l[d])) ?? 0;
      const m = shifted(k, by);
      const deep = range(Math.max(acc.l.length, m.l.length));
      return { x: { ...acc.x, ...m.x }, l: map(deep, (d) => min([acc.l[d], m.l[d]].filter(isNumber)) ?? 0), r: map(deep, (d) => max([acc.r[d], m.r[d]].filter(isNumber)) ?? 0) };
    }, kids[0]);
    const ids = kidsOf(t, id);
    const mid = (row.x[ids[0]] + row.x[last(ids) ?? ids[0]]) / 2;
    const c = shifted(row, -mid);
    return { x: { ...c.x, [id]: 0 }, l: [-own, ...c.l], r: [own, ...c.r] };
  };
  const all = place(rootOf(t));
  return shifted(all, -((min(all.l) ?? 0) + (max(all.r) ?? 0)) / 2).x;
}

const packs = new Map<string, { x: Record<string, number>; tiers: Record<string, number> }>();

/** Packed knot columns of a tarombo whose crowded rows may stack names in up to `limit` tiers (remembered per shape). */
export function familyRows(t: Tree, lh: number, limit: number, tagged: string[]) {
  const key = JSON.stringify([t.parent, t.label, lh, limit, tagged]);
  const known = packs.get(key);
  if (known) return known;
  const w = (id: string) => labelW(t.label[id] ?? id, lh);
  const rows = values(groupBy(t.ids, (id) => depthOf(t, id)));
  const at = (phi: number) => packTree(t, (id) => Math.max(BUD, (phi * w(id)) / 2) + GAP / 2);
  const tiersFor = (x: Record<string, number>): Record<string, number> =>
    fromPairs(flatMap(rows, (row) => map(tiersOf(map(row, (id) => ({ x: x[id], w: w(id), h: tagged.includes(id) ? 2 : 1 })), GAP * 0.9), (k, i) => [row[i], k])));
  const top = Math.max(limit, tagged.length ? 2 : 1);
  const ok = (phi: number) => {
    const k = tiersFor(at(phi));
    return every(t.ids, (id) => k[id] + (tagged.includes(id) ? 2 : 1) <= top);
  };
  const phi = ok(0.3) ? 0.3 : smallestScale(0.3, 1.05, ok);
  const x = at(phi);
  const out = { x, tiers: tiersFor(x) };
  packs.set(key, out);
  return out;
}

export const meets = (a: Rect, b: Rect, pad: number) => a.x0 < b.x1 + pad && b.x0 < a.x1 + pad && a.y0 < b.y1 + pad && b.y0 < a.y1 + pad;

/** True when two text rects, or a text rect and a solid one, overlap (solid pairs may touch). */
export const clash = (rects: Rect[], pad = 0.02) =>
  some(rects, (a, i) => some(rects.slice(i + 1), (b) => (a.text || b.text) && meets(a, b, pad)));
