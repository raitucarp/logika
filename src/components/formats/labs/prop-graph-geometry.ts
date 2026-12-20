import { times } from "lodash-es";

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** Shared frame of every arrow-graph drawing (SVG user units). */
export const GRAPH = { width: 340, height: 296, centerX: 170, centerY: 150, ring: 96, node: 21, bend: 22, loop: 40 };

const add = ({ x, y }: Point, otherPoint: Point): Point => ({ x: x + otherPoint.x, y: y + otherPoint.y });
const sub = ({ x, y }: Point, otherPoint: Point): Point => ({ x: x - otherPoint.x, y: y - otherPoint.y });
const scale = ({ x, y }: Point, factor: number): Point => ({ x: x * factor, y: y * factor });
const unit = ({ x, y }: Point): Point => {
  const length = Math.hypot(x, y) || 1;
  return { x: x / length, y: y / length };
};
const format = ({ x, y }: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** Stalls sit on a circle; clockwise from the top-left: four stalls form a square, three a triangle. */
export const nodePositions = (count: number): Point[] => {
  const createNodePosition = (index: number) => {
    const angle = -Math.PI / 2 - Math.PI / count + (index * 2 * Math.PI) / count;
    return { x: GRAPH.centerX + Math.cos(angle) * GRAPH.ring, y: GRAPH.centerY + Math.sin(angle) * GRAPH.ring };
  };
  return times(count, createNodePosition);
};

/**
 * Curved arrow from p to q. The bend always leans to the left of the direction of travel,
 * so ⟨x, y⟩ and ⟨y, x⟩ become two separate arcs instead of one double-headed line.
 */
export function arcPath(firstPoint: Point, secondPoint: Point, gap = 3): string {
  const otherPoint = unit(sub(secondPoint, firstPoint));
  const normal = { x: otherPoint.y, y: -otherPoint.x };
  const control = add(scale(add(firstPoint, secondPoint), 0.5), scale(normal, GRAPH.bend));
  const start = add(firstPoint, scale(unit(sub(control, firstPoint)), GRAPH.node));
  const end = add(secondPoint, scale(unit(sub(control, secondPoint)), GRAPH.node + gap));
  return `M ${format(start)} Q ${format(control)} ${format(end)}`;
}

/** Point halfway along the curved arrow from p to q (a quadratic's midpoint sits half a bend off the chord). */
export function arcMid(firstPoint: Point, secondPoint: Point): Point {
  const otherPoint = unit(sub(secondPoint, firstPoint));
  return add(scale(add(firstPoint, secondPoint), 0.5), scale({ x: otherPoint.y, y: -otherPoint.x }, GRAPH.bend / 2));
}

const rotate = ({ x, y }: Point, angle: number): Point => ({
  x: x * Math.cos(angle) - y * Math.sin(angle),
  y: x * Math.sin(angle) + y * Math.cos(angle),
});

/** Unit vector from the centre of the ring out through a stall. */
export const outwardOf = (otherPoint: Point): Point => unit(sub(otherPoint, { x: GRAPH.centerX, y: GRAPH.centerY }));

/** A loop ⟨x, x⟩ drawn as a petal on the outer side of the stall. */
export function loopPath(center: Point, gap = 3): string {
  const node = GRAPH.node;
  const direction = outwardOf(center);
  const reach = node + GRAPH.loop + 8;
  const start = add(center, scale(rotate(direction, -0.6), node));
  const end = add(center, scale(rotate(direction, 0.6), node + gap));
  const firstControl = add(center, scale(rotate(direction, -0.5), reach));
  const secondControl = add(center, scale(rotate(direction, 0.5), reach));
  return `M ${format(start)} C ${format(firstControl)} ${format(secondControl)} ${format(end)}`;
}

/**
 * Where a stall's name goes: on its outer side, tucked on the vertical side away from its loop
 * (or straight beside it when the stall sits mid-column).
 */
export function namePlacement(otherPoint: Point): { x: number; y: number; anchor: "start" | "end" } {
  const direction = outwardOf(otherPoint);
  if (Math.abs(direction.x) < 0.3) return { x: otherPoint.x + GRAPH.node + 8, y: otherPoint.y + 4, anchor: "start" };
  const side = Math.sign(direction.x);
  return {
    x: otherPoint.x + side * (GRAPH.node - 4),
    y: otherPoint.y - Math.sign(direction.y) * 22 + 4,
    anchor: side > 0 ? "start" : "end",
  };
}

/** Path for ⟨x, y⟩ whether it is a loop or a proper arrow. */
export const arrowPath = (firstPoint: Point, secondPoint: Point, isLoop: boolean) =>
  isLoop ? loopPath(firstPoint) : arcPath(firstPoint, secondPoint);
