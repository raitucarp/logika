import { filter, map, max, min, reduce } from "lodash-es";
import type { KonigKnot } from "./tre-konig-math";

export interface BanyanSpot {
  x: number;
  y: number;
  z: number;
  /** Direction (radians, around the vertical) the twig grew in; children fan out around it. */
  az: number;
}

const RISE = 0.72;
const REACH = 1.25;
const TWIST = 2.4;
const FAN = 1.9;
/** Height of the old trunk below the root knot, and the radius of the patch of ground it stands on. */
export const TRUNK = 0.6;
export const GROUND = 0.85;

const childSpot = (p: BanyanSpot, k: KonigKnot): BanyanSpot => {
  const alone = k.siblings <= 1;
  const offset = alone ? 0 : TWIST + (k.index - (k.siblings - 1) / 2) * (FAN / (k.siblings - 1));
  /** The root's children share the full circle (at slightly different heights); deeper ones fan out around their parent. */
  const first = k.depth === 1;
  const az = first ? (k.index * 2 * Math.PI) / Math.max(1, k.siblings) + 0.4 : p.az + offset;
  const rise = RISE * (first ? 1 + 0.12 * k.index : 1);
  /** A lone child (a chain) climbs nearly straight up. */
  const reach = REACH * (alone && !first ? 0.3 : 1);
  return { x: p.x + Math.cos(az) * reach, y: p.y + rise, z: p.z + Math.sin(az) * reach, az };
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

/** What the camera must keep in view: a centre, a horizontal radius around it and a half-height. */
export interface BanyanFrame {
  cx: number;
  cy: number;
  cz: number;
  radius: number;
  halfHeight: number;
}

/** Room left above a knot for its label, in tree units. */
const LABEL_ROOM = 0.45;

/**
 * Frames the top `window` generations (the whole tree while it is small, then the part around the tip),
 * plus the trunk and its ground patch while the root is still in view.
 */
export function frameOf(knots: KonigKnot[], spots: Record<string, BanyanSpot>, window = 7): BanyanFrame {
  const deepest = max(map(knots, "depth")) ?? 0;
  const shown = filter(knots, (k) => k.depth >= deepest - window);
  const withRoot = deepest - window <= 0;
  const ground = withRoot ? map([[GROUND, 0], [-GROUND, 0], [0, GROUND], [0, -GROUND]], ([x, z]) => ({ x, y: -TRUNK, z })) : [];
  const pts = [...map(shown, (k) => spots[k.id]), ...ground];
  const xs = map(pts, "x");
  const ys = [...map(pts, "y"), ...map(shown, (k) => spots[k.id].y + LABEL_ROOM)];
  const zs = map(pts, "z");
  const mid = (v: number[]) => ((min(v) ?? 0) + (max(v) ?? 0)) / 2;
  const cx = mid(xs);
  const cz = mid(zs);
  const cy = mid(ys);
  const radius = max(map(pts, (p) => Math.hypot(p.x - cx, p.z - cz))) ?? 1;
  return { cx, cy, cz, radius: radius + 0.25, halfHeight: ((max(ys) ?? 0) - (min(ys) ?? 0)) / 2 + 0.15 };
}

/**
 * Camera distance that keeps the frame inside the view with the given margin, whichever way the tree has
 * been spun: the half-height against the vertical field of view, the radius against the horizontal one.
 */
export function frameDistance(f: BanyanFrame, fovDeg: number, aspect: number, margin = 0.15) {
  const tanV = Math.tan((fovDeg * Math.PI) / 360) * (1 - margin);
  const tanH = tanV * aspect;
  return Math.max(f.halfHeight / tanV + f.radius * 0.3, f.radius / tanH + f.radius, 2.5);
}
