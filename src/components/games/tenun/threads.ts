import * as THREE from "three";
import { makeRisoMaterial, pickable } from "../engine";
import type { Spot } from "./layout";

/**
 * One thread ⟨x, y⟩ over a peg board: an arch from peg x to peg y with a knot
 * at its root and a boat-bead arrowhead near its end. Opposite threads lean
 * to opposite sides, so ⟨x, y⟩ and ⟨y, x⟩ never overlap. A loop ⟨x, x⟩ is a
 * small upright ring beside its peg. An invisible fat tube makes it easy to
 * point at (bench only).
 */

export interface ThreadLook {
  readonly color: string;
  /** Thicker and glowing (the latest power on the cloth). */
  readonly isBold?: boolean;
  /** Pick data for hover notes (bench threads). */
  readonly pick?: Record<string, unknown>;
}

const UP = new THREE.Vector3(0, 1, 0);

function archCurve(spot: Spot, otherSpot: Spot, top: number, scale: number) {
  const point = new THREE.Vector3(spot.x, top, spot.z);
  const otherPoint = new THREE.Vector3(otherSpot.x, top, otherSpot.z);
  const direction = otherPoint.clone().sub(point);
  const length = direction.length();
  // Lean to the right of the direction of travel (seen from above).
  const side = new THREE.Vector3(-direction.z, 0, direction.x).normalize().multiplyScalar(0.26 * scale);
  const mid = point
    .clone()
    .add(otherPoint)
    .multiplyScalar(0.5)
    .add(side)
    .setY(top + (0.3 + 0.16 * length) * Math.min(1, scale + 0.2));
  return new THREE.QuadraticBezierCurve3(point, mid, otherPoint);
}

function loopCurve(spot: Spot, top: number, out: THREE.Vector3, scale: number) {
  const radius = 0.22 * scale;
  const point = new THREE.Vector3(spot.x, top + radius * 0.9, spot.z).addScaledVector(out, radius * 0.85);
  const createPoint = (_: unknown, index: number) => {
    const angle = -Math.PI / 2 + (index / 9) * Math.PI * 2;
    return point
      .clone()
      .addScaledVector(out, Math.cos(angle) * radius)
      .addScaledVector(UP, Math.sin(angle) * radius);
  };
  const points = Array.from({ length: 9 }, createPoint);
  return new THREE.CatmullRomCurve3(points, true);
}

/** Builds one thread (from peg spot a to b; `out` points away from the board centre for loops). */
export function makeThread(
  spot: Spot,
  otherSpot: Spot,
  isLoop: boolean,
  out: THREE.Vector3,
  look: ThreadLook,
  top: number,
  scale = 1
) {
  const { isBold, color, pick } = look;
  const group = new THREE.Group();
  const curve = isLoop ? loopCurve(spot, top, out, scale) : archCurve(spot, otherSpot, top, scale);
  const radius = (isBold ? 0.045 : 0.03) * Math.max(scale, 0.7);
  const material = makeRisoMaterial({
    color,
    halftone: 0.15,
    roughness: 0.55,
    emissive: isBold ? color : undefined,
    emissiveIntensity: isBold ? 0.45 : 0,
  });
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, isLoop ? 18 : 22, radius, 6, isLoop), material);
  tube.castShadow = true;
  const at = isLoop ? 0.25 : 0.8;
  const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 3.2, radius * 7.5, 8), material);
  head.position.copy(curve.getPointAt(at));
  head.quaternion.setFromUnitVectors(UP, curve.getTangentAt(at).normalize());
  const knot = new THREE.Mesh(new THREE.SphereGeometry(radius * 2.2, 10, 8), material);
  knot.position.copy(curve.getPointAt(isLoop ? 0.75 : 0.04));
  group.add(tube, head, knot);
  if (pick) {
    const ghost = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });
    const hit = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.12, 5, isLoop), ghost);
    hit.userData.noFrame = true;
    group.add(pickable(hit, pick));
  }
  return { group, material };
}
