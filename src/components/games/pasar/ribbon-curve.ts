import * as THREE from "three";
import { ANCHOR_Y } from "./stall";

export interface Entry {
  geometry: THREE.BufferGeometry;
  tip: THREE.Object3D;
  progress: number;
}

/**
 * Trade ribbons on the water: an arched ribbon with an arrowhead for x→y
 * (each direction bows to its own side, so a→b and b→a never overlap), a
 * ring around the roof for the loop x→x, gold guild ribbons, faint "owed"
 * ribbons for obligations and red tags for forbidden ribbons (kept off the
 * stalls, letters and fixtures `blocked` lists). New ribbons
 * unroll from their stall.
 */
export const UP = new THREE.Vector3(0, 1, 0);

export const LOOP_RADIUS = 0.47;

export const LOOP_ARC = Math.PI * 1.72;

/** Arc from stall a to stall b, bowed to the right of its direction. */
export function curveOf(point: THREE.Vector3, otherPoint: THREE.Vector3) {
  const flat = otherPoint.clone().sub(point).setY(0);
  const length = flat.length();
  const direction = flat.normalize();
  const side = new THREE.Vector3(-direction.z, 0, direction.x);
  const start = point.clone().addScaledVector(side, 0.12).addScaledVector(direction, 0.2);
  const end = otherPoint.clone().addScaledVector(side, 0.12).addScaledVector(direction, -0.24);
  const mid = start
    .clone()
    .lerp(end, 0.5)
    .addScaledVector(side, 0.22 + length * 0.05)
    .setY(ANCHOR_Y + 0.4 + length * 0.12);
  return new THREE.QuadraticBezierCurve3(start, mid, end);
}
