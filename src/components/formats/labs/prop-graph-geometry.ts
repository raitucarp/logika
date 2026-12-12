import { times } from "lodash-es";

export interface Pt {
  x: number;
  y: number;
}

/** Shared frame of every arrow-graph drawing (SVG user units). */
export const GRAPH = { width: 340, height: 296, cx: 170, cy: 150, ring: 96, node: 21, bend: 22, loop: 40 };

const add = (a: Pt, b: Pt): Pt => ({ x: a.x + b.x, y: a.y + b.y });
const sub = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y });
const scale = (a: Pt, k: number): Pt => ({ x: a.x * k, y: a.y * k });
const unit = (a: Pt): Pt => {
  const len = Math.hypot(a.x, a.y) || 1;
  return { x: a.x / len, y: a.y / len };
};
const fmt = (p: Pt) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;

/** Stalls sit on a circle; clockwise from the top-left: four stalls form a square, three a triangle. */
export const nodePositions = (count: number): Pt[] =>
  times(count, (i) => {
    const angle = -Math.PI / 2 - Math.PI / count + (i * 2 * Math.PI) / count;
    return { x: GRAPH.cx + Math.cos(angle) * GRAPH.ring, y: GRAPH.cy + Math.sin(angle) * GRAPH.ring };
  });

/**
 * Curved arrow from p to q. The bend always leans to the left of the direction of travel,
 * so ⟨x, y⟩ and ⟨y, x⟩ become two separate arcs instead of one double-headed line.
 */
export function arcPath(p: Pt, q: Pt, gap = 3): string {
  const d = unit(sub(q, p));
  const normal = { x: d.y, y: -d.x };
  const ctrl = add(scale(add(p, q), 0.5), scale(normal, GRAPH.bend));
  const start = add(p, scale(unit(sub(ctrl, p)), GRAPH.node));
  const end = add(q, scale(unit(sub(ctrl, q)), GRAPH.node + gap));
  return `M ${fmt(start)} Q ${fmt(ctrl)} ${fmt(end)}`;
}

/** Point halfway along the curved arrow from p to q (a quadratic's midpoint sits half a bend off the chord). */
export function arcMid(p: Pt, q: Pt): Pt {
  const d = unit(sub(q, p));
  return add(scale(add(p, q), 0.5), scale({ x: d.y, y: -d.x }, GRAPH.bend / 2));
}

const rotate = (v: Pt, a: number): Pt => ({
  x: v.x * Math.cos(a) - v.y * Math.sin(a),
  y: v.x * Math.sin(a) + v.y * Math.cos(a),
});

/** Unit vector from the centre of the ring out through a stall. */
export const outwardOf = (p: Pt): Pt => unit(sub(p, { x: GRAPH.cx, y: GRAPH.cy }));

/** A loop ⟨x, x⟩ drawn as a petal on the outer side of the stall. */
export function loopPath(p: Pt, gap = 3): string {
  const r = GRAPH.node;
  const dir = outwardOf(p);
  const reach = r + GRAPH.loop + 8;
  const start = add(p, scale(rotate(dir, -0.6), r));
  const end = add(p, scale(rotate(dir, 0.6), r + gap));
  const c1 = add(p, scale(rotate(dir, -0.5), reach));
  const c2 = add(p, scale(rotate(dir, 0.5), reach));
  return `M ${fmt(start)} C ${fmt(c1)} ${fmt(c2)} ${fmt(end)}`;
}

/**
 * Where a stall's name goes: on its outer side, tucked on the vertical side away from its loop
 * (or straight beside it when the stall sits mid-column).
 */
export function namePlacement(p: Pt): { x: number; y: number; anchor: "start" | "end" } {
  const dir = outwardOf(p);
  if (Math.abs(dir.x) < 0.3) return { x: p.x + GRAPH.node + 8, y: p.y + 4, anchor: "start" };
  const side = Math.sign(dir.x);
  return { x: p.x + side * (GRAPH.node - 4), y: p.y - Math.sign(dir.y) * 22 + 4, anchor: side > 0 ? "start" : "end" };
}

/** Path for ⟨x, y⟩ whether it is a loop or a proper arrow. */
export const arrowPath = (p: Pt, q: Pt, isLoop: boolean) => (isLoop ? loopPath(p) : arcPath(p, q));
