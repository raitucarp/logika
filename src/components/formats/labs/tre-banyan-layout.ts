import { map, max, reduce } from "lodash-es";
import type { KonigKnot } from "./tre-konig-math";

export interface BanyanSpot {
  x: number;
  y: number;
  z: number;
  /** Direction (radians, around the vertical) the twig grew in; children fan out around it. */
  az: number;
}

/** Each generation is shorter by this factor, so the endless banyan still fits in a finite crown. */
const SHRINK = 0.8;
const RISE = 0.82;
const REACH = 0.95;
const TWIST = 2.4;
const FAN = 1.9;

const childSpot = (p: BanyanSpot, k: KonigKnot): BanyanSpot => {
  const scale = SHRINK ** (k.depth - 1);
  const alone = k.siblings <= 1;
  const offset = alone ? 0 : TWIST + (k.index - (k.siblings - 1) / 2) * (FAN / (k.siblings - 1));
  /** The root's children share the full circle; deeper ones fan out around their parent's direction. */
  const az = k.depth === 1 ? (k.index * 2 * Math.PI) / Math.max(1, k.siblings) + 0.4 : p.az + offset;
  /** A lone child (a chain) climbs nearly straight up. */
  const reach = REACH * scale * (alone && k.depth > 1 ? 0.3 : 1);
  return { x: p.x + Math.cos(az) * reach, y: p.y + RISE * scale, z: p.z + Math.sin(az) * reach, az };
};

/** Places every knot: the root at the origin, each child up and out from its parent (parents come first in the list). */
export function banyanLayout(knots: KonigKnot[]): Record<string, BanyanSpot> {
  return reduce(
    knots,
    (acc: Record<string, BanyanSpot>, k) => ({
      ...acc,
      [k.id]: k.parent === null || !acc[k.parent] ? { x: 0, y: 0, z: 0, az: 0 } : childSpot(acc[k.parent], k),
    }),
    {}
  );
}

/** Uniform scale that keeps the crown inside a cylinder of the given radius and height. */
export function fitScale(spots: Record<string, BanyanSpot>, radius: number, height: number) {
  const all = Object.values(spots);
  const r = max(map(all, (s) => Math.hypot(s.x, s.z))) ?? 0;
  const h = max(map(all, "y")) ?? 0;
  return Math.min(1, radius / Math.max(r, 0.001), height / Math.max(h, 0.001));
}
