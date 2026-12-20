import * as THREE from "three";
import { map, times } from "lodash-es";

const UP = new THREE.Vector3(0, 1, 0);
const RADIUS = 0.035;
export const SAMPLES = 24;

/** Where ropes tie onto a post: R low, S higher, the joined (gold) ropes on top. */
export const TIE_HEIGHT = { r: 0.62, s: 1.0, gold: 1.4 } as const;
export type TieLevel = keyof typeof TIE_HEIGHT;

/** A rope arching from one post to another; it leans to the left of travel so two-way pairs part. */
export function arcCurve(from: THREE.Vector3, to: THREE.Vector3, lift = 0.45, lean = 0.22): THREE.Curve<THREE.Vector3> {
  const direction = to.clone().sub(from);
  const side = new THREE.Vector3().crossVectors(UP, direction).normalize().multiplyScalar(-lean);
  const mid = from
    .clone()
    .add(to)
    .multiplyScalar(0.5)
    .add(side)
    .add(new THREE.Vector3(0, lift, 0));
  return new THREE.QuadraticBezierCurve3(from, mid, to);
}

/** A petal-shaped rope leaving a post outward and tying back onto the same post: a pair ⟨x, x⟩. */
export function loopCurve(tie: THREE.Vector3, out: THREE.Vector3, size = 0.42): THREE.Curve<THREE.Vector3> {
  const outward = out.clone().setY(0).normalize();
  const sideways = new THREE.Vector3().crossVectors(UP, outward);
  const at = ([first, upward, second]: number[]) =>
    tie
      .clone()
      .add(outward.clone().multiplyScalar(first * size))
      .add(new THREE.Vector3(0, upward * size, 0))
      .add(sideways.clone().multiplyScalar(second * size));
  return new THREE.CatmullRomCurve3(
    map(
      [
        [0.12, 0, -0.25],
        [0.7, 0.55, -0.55],
        [1.35, 0.45, 0],
        [0.7, 0.3, 0.55],
        [0.12, 0, 0.25],
      ],
      at
    )
  );
}

/** Evenly spaced points along a curve (for morphing one rope shape into another). */
export const samplePoints = (curve: THREE.Curve<THREE.Vector3>, count = SAMPLES) => curve.getSpacedPoints(count - 1);

/** Two curves walked one after the other, as one list of `SAMPLES` points: the rope x → y tied to y → z. */
export function joinedPoints(first: THREE.Curve<THREE.Vector3>, second: THREE.Curve<THREE.Vector3>) {
  const half = SAMPLES / 2;
  return [...samplePoints(first, half), ...samplePoints(second, half)];
}

export const interpolatePoints = (first: THREE.Vector3[], second: THREE.Vector3[], progress: number) => {
  const createInterpolatePoint = (vector: THREE.Vector3, index: number) => vector.clone().lerp(second[index], progress);
  return map(first, createInterpolatePoint);
};

export function ropeMaterial(color: number) {
  return new THREE.MeshPhysicalMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.12,
    roughness: 0.55,
    sheen: 0.6,
    transparent: true,
    opacity: 1,
  });
}

export const tubeAlong = (curve: THREE.Curve<THREE.Vector3>) => new THREE.TubeGeometry(curve, 48, RADIUS, 8, false);

/** The shuttle-shaped arrow-head that rides on a rope. */
export const makeHead = (material: THREE.Material) => {
  const head = new THREE.Mesh(new THREE.ConeGeometry(RADIUS * 2.8, RADIUS * 7, 12), material);
  head.castShadow = true;
  return head;
};

/**
 * Puts the head at parameter `t` of the curve, pointing along travel (`sign` 1) or against it (−1):
 * flipping a rope into its converse slides the head from the far end back to the start and turns it.
 */
export function placeHead(head: THREE.Mesh, curve: THREE.Curve<THREE.Vector3>, progress: number, sign: number) {
  const clampedProgress = THREE.MathUtils.clamp(progress, 0.02, 0.98);
  head.position.copy(curve.getPointAt(clampedProgress));
  head.quaternion.setFromUnitVectors(UP, curve.getTangentAt(clampedProgress).normalize().multiplyScalar(sign));
}

/** Small knot beads where a rope ties onto a post. */
export const knotBeads = (points: THREE.Vector3[], material: THREE.Material) => {
  const createBead = (index: number) => {
    const bead = new THREE.Mesh(new THREE.SphereGeometry(RADIUS * 1.9, 12, 10), material);
    bead.position.copy(points[index]);
    return bead;
  };
  return times(points.length, createBead);
};
