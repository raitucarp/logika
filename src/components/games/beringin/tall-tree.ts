import { every, flatMap, fromPairs, groupBy, last, map, max, min, reduce, some, sortBy, values } from "lodash-es";
import { BUD, GAP, type Rectangle } from "./tall-screen";
import { labelWidth, smallestScale, tiersOf } from "./tiers";
import { depthOf, kidsOf, rootOf, type Tree } from "./tree";
import { placeSubtreeBeside, Shape, shifted } from "./tall-tree-helpers";

/**
 * Knot rows of a tall banyan: the column scale and the label tier of every
 * knot, so that a row never needs more than a set number of tiers, and a
 * check that no two labels (or a label and a bud) overlap.
 */

export interface Node {
  readonly id: string;
  readonly column: number;
  readonly depth: number;
  readonly text: string;
}

const createGap = (row: Node[]) => {
  const xValues = sortBy(map(row, "column"));
  const measureColumnGap = (x: number, index: number) => x - xValues[index];
  return xValues.slice(1).map(measureColumnGap);
};

/** Column scale and tiers so that no row needs more than `limit` tiers. */
export function rowsOf(nodes: Node[], lineHeight: number, limit: number) {
  const byDepth = values(groupBy(nodes, "depth"));
  const tiersAt = (columnScale: number): Record<string, number> => {
    const assignRowTiers = (row: Node[]) => {
      const measureNodeLabel = ({ column, text }: Node) => ({
        x: column * columnScale,
        width: labelWidth(text, lineHeight),
      });
      const toNodeTierEntry = (tier: number, index: number) => [row[index].id, tier];
      return map(tiersOf(map(row, measureNodeLabel), GAP), toNodeTierEntry);
    };
    return fromPairs(flatMap(byDepth, assignRowTiers));
  };
  const fits = (columnScale: number) => {
    const tiers = tiersAt(columnScale);
    const isNodeWithinLimit = ({ id }: Node) => tiers[id] < limit;
    return every(nodes, isNodeWithinLimit);
  };
  const gaps = flatMap(byDepth, createGap);
  const least = Math.max(0.01, min(gaps) ?? 1);
  const low = (2 * BUD + GAP) / least;
  const labelWidthNode = ({ text }: Node) => labelWidth(text, lineHeight);
  const widest = max(map(nodes, labelWidthNode)) ?? 1;
  const columnScale = nodes.length === 0 || fits(low) ? low : smallestScale(low, (widest + GAP) / least + low, fits);
  return { columnScale, tiers: tiersAt(columnScale) };
}

type HalfFunction = (id: string) => number;

/** Subtrees side by side as close as their outlines allow, each parent centred over its children. */
export function packTree(tree: Tree, half: HalfFunction): Record<string, number> {
  const place = (id: string): Shape => {
    const own = half(id);
    const kids = map(kidsOf(tree, id), place);
    if (!kids.length) return { x: { [id]: 0 }, leftEdges: [-own], rightEdges: [own] };
    const row = reduce(kids.slice(1), placeSubtreeBeside, kids[0]);
    const ids = kidsOf(tree, id);
    const mid = (row.x[ids[0]] + row.x[last(ids) ?? ids[0]]) / 2;
    const otherShape = shifted(row, -mid);
    return {
      x: { ...otherShape.x, [id]: 0 },
      leftEdges: [-own, ...otherShape.leftEdges],
      rightEdges: [own, ...otherShape.rightEdges],
    };
  };
  const all = place(rootOf(tree));
  return shifted(all, -((min(all.leftEdges) ?? 0) + (max(all.rightEdges) ?? 0)) / 2).x;
}

const packs = new Map<string, { x: Record<string, number>; tiers: Record<string, number> }>();

/** Packed knot columns of a tarombo whose crowded rows may stack names in up to `limit` tiers (remembered per shape). */
export function familyRows(tree: Tree, lineHeight: number, limit: number, tagged: string[]) {
  const { parent, label, ids } = tree;
  const key = JSON.stringify([parent, label, lineHeight, limit, tagged]);
  const known = packs.get(key);
  if (known) return known;
  const nameWidth = (id: string) => labelWidth(label[id] ?? id, lineHeight);
  const readDepth = (id: string) => depthOf(tree, id);
  const rows = values(groupBy(ids, readDepth));
  const at = (phi: number) => {
    const measureKnotHalfWidth = (id: string) => Math.max(BUD, (phi * nameWidth(id)) / 2) + GAP / 2;
    return packTree(tree, measureKnotHalfWidth);
  };
  const tiersFor = (x: Record<string, number>): Record<string, number> => {
    const createTier = (row: string[]) => {
      const measureNameLabel = (id: string) => ({
        x: x[id],
        width: nameWidth(id),
        height: tagged.includes(id) ? 2 : 1,
      });
      const toNameTierEntry = (tier: number, index: number) => [row[index], tier];
      return map(tiersOf(map(row, measureNameLabel), GAP * 0.9), toNameTierEntry);
    };
    return fromPairs(flatMap(rows, createTier));
  };
  const top = Math.max(limit, tagged.length ? 2 : 1);
  const ok = (phi: number) => {
    const tiers = tiersFor(at(phi));
    const isKnotWithinTop = (id: string) => tiers[id] + (tagged.includes(id) ? 2 : 1) <= top;
    return every(ids, isKnotWithinTop);
  };
  const phi = ok(0.3) ? 0.3 : smallestScale(0.3, 1.05, ok);
  const x = at(phi);
  const out = { x, tiers: tiersFor(x) };
  packs.set(key, out);
  return out;
}

export const meets = ({ x0, x1, y0, y1 }: Rectangle, otherRectangle: Rectangle, pad: number) =>
  x0 < otherRectangle.x1 + pad &&
  otherRectangle.x0 < x1 + pad &&
  y0 < otherRectangle.y1 + pad &&
  otherRectangle.y0 < y1 + pad;

/** True when two text rects, or a text rect and a solid one, overlap (solid pairs may touch). */
export const clash = (rectangles: Rectangle[], pad = 0.02) => {
  const overlapsLaterRectangle = (rectangle: Rectangle, index: number) => {
    const isClashingRectangle = (candidateRectangle: Rectangle) =>
      (rectangle.hasText || candidateRectangle.hasText) && meets(rectangle, candidateRectangle, pad);
    return some(rectangles.slice(index + 1), isClashingRectangle);
  };
  return some(rectangles, overlapsLaterRectangle);
};
