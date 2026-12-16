import * as THREE from "three";
import { map, range } from "lodash-es";

/** Mbah Sumi's boxes stand on a long low rack at the back, one per balance −max … max, left to right. */
export const BOX_GAP = 0.5;
export const BOX = { w: 0.38, h: 0.2, d: 0.3 };
export const RACK_Z = -0.95;
export const RACK_TOP = 0.32;
/** The slip table in front: its top, its centre's depth, and the two crate stacks on it. */
export const TABLE = { y: 0.46, z: 0.95, w: 2.3, d: 0.72 };
export const STACK_X = 0.95;
export const CRATE = { w: 0.32, h: 0.12, d: 0.26 };
/** Where the slip lies on the table, and where a filed slip begins its flight. */
export const SLIP_AT = new THREE.Vector3(0, TABLE.y + 0.012, TABLE.z + 0.12);
/** At most this many slips are drawn in one box (the readout lists them all). */
export const BOX_CAP = 8;
/** Mbah Sumi sits on a stool past the rack's right end; Wahyu stands between the rack and the table, on the left. */
export const SUMI_Z = RACK_Z - 0.05;
export const WAHYU_AT = new THREE.Vector3(-2.45, 0, 0.3);

/** The balances −max … max of the boxes, left to right. */
export const balances = (max: number) => range(-max, max + 1);
export const boxX = (d: number) => d * BOX_GAP;
/** x of Mbah Sumi: just past the right end of the rack. */
export const sumiX = (max: number) => boxX(max) + 0.6;

/** The resting place of the i-th slip inside the box of balance d (a gently fanned pile). */
export const cardSpot = (d: number, i: number) =>
  new THREE.Vector3(boxX(d) + ((i % 3) - 1) * 0.025, RACK_TOP + 0.03 + i * 0.016, RACK_Z + ((i % 2) - 0.5) * 0.03);

/**
 * The tag of a box floats above it; odd balances float a tag's height higher, so neighbouring tags never touch,
 * even on a phone, where boxes stand closer on screen than a tag is wide.
 */
export const boxTagAt = (d: number) => new THREE.Vector3(boxX(d), RACK_TOP + BOX.h + (Math.abs(d) % 2 === 1 ? 1.15 : 0.3), RACK_Z);

/** The bottom of the i-th crate (0-based) of a stack at x. */
export const crateAt = (x: number, i: number) => new THREE.Vector3(x, TABLE.y + i * (CRATE.h + 0.008), TABLE.z - 0.08);
/** The height above the floor of a stack's tag: just over the tallest stack the steppers allow. */
export const stackTagY = (max: number) => TABLE.y + max * (CRATE.h + 0.008) + 0.2;

/** A flight path for a filed slip: from the table up over the rack and down into its box. */
export function flightCurve(d: number, i: number) {
  const end = cardSpot(d, i);
  const mid = SLIP_AT.clone().lerp(end, 0.5).setY(1.55);
  return new THREE.QuadraticBezierCurve3(SLIP_AT.clone(), mid, end);
}

/** The corners of everything meaningful on the stage (labels are added separately, at their screen size). */
export function hallPoints(max: number) {
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const left = boxX(-max) - BOX.w;
  const right = sumiX(max) + 0.3;
  return [
    v(left, 0, RACK_Z - 0.3), v(right, 0, RACK_Z - 0.3), v(left, 1.75, RACK_Z), v(right, 0.95, RACK_Z),
    v(WAHYU_AT.x - 0.3, 0.95, WAHYU_AT.z + 0.45), v(-TABLE.w / 2 - 0.1, 0, TABLE.z + TABLE.d / 2 + 0.05), v(TABLE.w / 2 + 0.1, 0, TABLE.z + TABLE.d / 2 + 0.05),
    v(0, 1.6, 0), ...map([-1, 1], (s) => v(s * STACK_X, TABLE.y + 7 * CRATE.h, TABLE.z)),
  ];
}
