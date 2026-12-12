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
  color: string;
  /** Thicker and glowing (the latest power on the cloth). */
  bold?: boolean;
  /** Pick data for hover notes (bench threads). */
  pick?: Record<string, unknown>;
}

const UP = new THREE.Vector3(0, 1, 0);

function archCurve(a: Spot, b: Spot, top: number, scale: number) {
  const p0 = new THREE.Vector3(a.x, top, a.z);
  const p2 = new THREE.Vector3(b.x, top, b.z);
  const dir = p2.clone().sub(p0);
  const len = dir.length();
  // Lean to the right of the direction of travel (seen from above).
  const side = new THREE.Vector3(-dir.z, 0, dir.x).normalize().multiplyScalar(0.26 * scale);
  const mid = p0.clone().add(p2).multiplyScalar(0.5).add(side).setY(top + (0.3 + 0.16 * len) * Math.min(1, scale + 0.2));
  return new THREE.QuadraticBezierCurve3(p0, mid, p2);
}

function loopCurve(a: Spot, top: number, out: THREE.Vector3, scale: number) {
  const r = 0.22 * scale;
  const c = new THREE.Vector3(a.x, top + r * 0.9, a.z).addScaledVector(out, r * 0.85);
  const pts = Array.from({ length: 9 }, (_, i) => {
    const t = -Math.PI / 2 + (i / 9) * Math.PI * 2;
    return c.clone().addScaledVector(out, Math.cos(t) * r).addScaledVector(UP, Math.sin(t) * r);
  });
  return new THREE.CatmullRomCurve3(pts, true);
}

/** Builds one thread (from peg spot a to b; `out` points away from the board centre for loops). */
export function makeThread(a: Spot, b: Spot, loop: boolean, out: THREE.Vector3, look: ThreadLook, top: number, scale = 1) {
  const group = new THREE.Group();
  const curve = loop ? loopCurve(a, top, out, scale) : archCurve(a, b, top, scale);
  const radius = (look.bold ? 0.045 : 0.03) * Math.max(scale, 0.7);
  const mat = makeRisoMaterial({
    color: look.color,
    halftone: 0.15,
    roughness: 0.55,
    emissive: look.bold ? look.color : undefined,
    emissiveIntensity: look.bold ? 0.45 : 0,
  });
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, loop ? 18 : 22, radius, 6, loop), mat);
  tube.castShadow = true;
  const at = loop ? 0.25 : 0.8;
  const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 3.2, radius * 7.5, 8), mat);
  head.position.copy(curve.getPointAt(at));
  head.quaternion.setFromUnitVectors(UP, curve.getTangentAt(at).normalize());
  const knot = new THREE.Mesh(new THREE.SphereGeometry(radius * 2.2, 10, 8), mat);
  knot.position.copy(curve.getPointAt(loop ? 0.75 : 0.04));
  group.add(tube, head, knot);
  if (look.pick) {
    const ghost = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });
    const hit = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.12, 5, loop), ghost);
    hit.userData.noFrame = true;
    group.add(pickable(hit, look.pick));
  }
  return { group, mat };
}
