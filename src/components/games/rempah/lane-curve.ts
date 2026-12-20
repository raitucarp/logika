import * as THREE from "three";
import { times } from "lodash-es";
import { ISLAND_RADIUS, LANE_Y, LOOP_RADIUS } from "./layout";

const LOOP_ARC = Math.PI * 1.7;

const LOOP_START = Math.PI * 0.35;

/** The course of a lane from a to b on the water (around the island for a loop). */
export function laneCurve(point: THREE.Vector3, otherPoint: THREE.Vector3): THREE.Curve<THREE.Vector3> {
  if (point.distanceTo(otherPoint) < 0.01) {
    const createPoint = (index: number) => {
      const angle = LOOP_START + (LOOP_ARC * index) / 24;
      return new THREE.Vector3(
        point.x + Math.cos(angle) * LOOP_RADIUS,
        LANE_Y,
        point.z + Math.sin(angle) * LOOP_RADIUS
      );
    };
    const points = times(25, createPoint);
    return new THREE.CatmullRomCurve3(points);
  }
  const flat = otherPoint.clone().sub(point).setY(0);
  const length = flat.length();
  const direction = flat.normalize();
  const side = new THREE.Vector3(-direction.z, 0, direction.x);
  const start = point
    .clone()
    .addScaledVector(direction, ISLAND_RADIUS + 0.1)
    .addScaledVector(side, 0.14)
    .setY(LANE_Y);
  const end = otherPoint
    .clone()
    .addScaledVector(direction, -(ISLAND_RADIUS + 0.18))
    .addScaledVector(side, 0.14)
    .setY(LANE_Y);
  const mid = start
    .clone()
    .lerp(end, 0.5)
    .addScaledVector(side, 0.12 + length * 0.05);
  return new THREE.QuadraticBezierCurve3(start, mid, end);
}
