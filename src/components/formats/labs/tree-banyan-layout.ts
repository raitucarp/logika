import { filter, map, max, min, reduce } from "lodash-es";
import type { KonigKnot } from "./tree-konig-math";

interface MeasureCenterDistanceInput {
  x: number;
  z: number;
}

export interface BanyanSpot {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** Direction (radians, around the vertical) the twig grew in; children fan out around it. */
  readonly azimuth: number;
}

const RISE = 0.72;
const REACH = 1.25;
const TWIST = 2.4;
const FAN = 1.9;
/** Height of the old trunk below the root knot, and the radius of the patch of ground it stands on. */
export const TRUNK = 0.6;
export const GROUND = 0.85;

const childSpot = (spot: BanyanSpot, { siblings, index, depth }: KonigKnot): BanyanSpot => {
  const isAlone = siblings <= 1;
  const offset = isAlone ? 0 : TWIST + (index - (siblings - 1) / 2) * (FAN / (siblings - 1));
  /** The root's children share the full circle (at slightly different heights); deeper ones fan out around their parent. */
  const isFirst = depth === 1;
  const azimuth = isFirst ? (index * 2 * Math.PI) / Math.max(1, siblings) + 0.4 : spot.azimuth + offset;
  const rise = RISE * (isFirst ? 1 + 0.12 * index : 1);
  /** A lone child (a chain) climbs nearly straight up. */
  const reach = REACH * (isAlone && !isFirst ? 0.3 : 1);
  return { x: spot.x + Math.cos(azimuth) * reach, y: spot.y + rise, z: spot.z + Math.sin(azimuth) * reach, azimuth };
};

/** Places every knot: the root at the origin, each child up and out from its parent (parents come first in the list). */
export function banyanLayout(knots: KonigKnot[]): Record<string, BanyanSpot> {
  const placeKnot = (accumulator: Record<string, BanyanSpot>, knot: KonigKnot) => ({
    ...accumulator,
    [knot.id]:
      knot.parent === null || !accumulator[knot.parent]
        ? { x: 0, y: 0, z: 0, azimuth: 0 }
        : childSpot(accumulator[knot.parent], knot),
  });
  return reduce(knots, placeKnot, {});
}

/** What the camera must keep in view: a centre, a horizontal radius around it and a half-height. */
export interface BanyanFrame {
  readonly centerX: number;
  readonly centerY: number;
  readonly centerZ: number;
  readonly radius: number;
  readonly halfHeight: number;
}

/** Room left above a knot for its label, in tree units. */
const LABEL_ROOM = 0.45;

const createGroundPoint = ([x, z]: number[]) => ({ x, y: -TRUNK, z });

/**
 * Frames the top `window` generations (the whole tree while it is small, then the part around the tip),
 * plus the trunk and its ground patch while the root is still in view.
 */
export function frameOf(knots: KonigKnot[], spots: Record<string, BanyanSpot>, window = 7): BanyanFrame {
  const deepest = max(map(knots, "depth")) ?? 0;
  const isWithinWindow = ({ depth }: KonigKnot) => depth >= deepest - window;
  const shown = filter(knots, isWithinWindow);
  const hasRoot = deepest - window <= 0;
  const ground = hasRoot
    ? map(
        [
          [GROUND, 0],
          [-GROUND, 0],
          [0, GROUND],
          [0, -GROUND],
        ],
        createGroundPoint
      )
    : [];
  const readSpot = ({ id }: KonigKnot) => spots[id];
  const points = [...map(shown, readSpot), ...ground];
  const xValues = map(points, "x");
  const measureLabelTop = ({ id }: KonigKnot) => spots[id].y + LABEL_ROOM;
  const yValues = [...map(points, "y"), ...map(shown, measureLabelTop)];
  const zValues = map(points, "z");
  const mid = (coordinates: number[]) => ((min(coordinates) ?? 0) + (max(coordinates) ?? 0)) / 2;
  const centerX = mid(xValues);
  const centerZ = mid(zValues);
  const centerY = mid(yValues);
  const measureCenterDistance = ({ x, z }: MeasureCenterDistanceInput) => Math.hypot(x - centerX, z - centerZ);
  const radius = max(map(points, measureCenterDistance)) ?? 1;
  return {
    centerX,
    centerY,
    centerZ,
    radius: radius + 0.25,
    halfHeight: ((max(yValues) ?? 0) - (min(yValues) ?? 0)) / 2 + 0.15,
  };
}

/**
 * Camera distance that keeps the frame inside the view with the given margin, whichever way the tree has
 * been spun: the half-height against the vertical field of view, the radius against the horizontal one.
 */
export function frameDistance(frame: BanyanFrame, fieldOfViewDegrees: number, aspect: number, margin = 0.15) {
  const verticalTangent = Math.tan((fieldOfViewDegrees * Math.PI) / 360) * (1 - margin);
  const tanHeight = verticalTangent * aspect;
  return Math.max(
    frame.halfHeight / verticalTangent + frame.radius * 0.3,
    frame.radius / tanHeight + frame.radius,
    2.5
  );
}
