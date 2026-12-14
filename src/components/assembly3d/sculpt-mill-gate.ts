import * as THREE from "three";
import { forEach, times } from "lodash-es";
import { ribbonAlong } from "./sculpt-badge-ribbons";
import { place } from "./sculpt-mirror-shelf";
import { makeBakulMesh, makeMillBoard, makeSackMesh, type MillMats } from "./sculpt-mill-mats";

/** A marker post with `count` beads: two beads for the even branch, one for the odd branch. */
function beadPost(mats: MillMats, x: number, z: number, count: number, mat: THREE.Material) {
  const g = new THREE.Group();
  g.add(place(new THREE.CylinderGeometry(0.016, 0.02, 0.36, 8), mats.darkTeak, x, 0.23, z));
  g.add(...times(count, (i) => place(new THREE.SphereGeometry(0.035, 12, 10), mat, x, 0.36 - i * 0.09, z)));
  return g;
}

/**
 * Step 6 · definition by cases: one chute runs from a sack into the pintu sorong, which sends it down
 * exactly one of two branches, the even branch (x/2) or the odd branch ((x + 1)/2). Never both, never neither.
 */
export function makeParityGate(mats: MillMats) {
  const g = new THREE.Group();
  g.add(makeMillBoard(mats, 1.2, 1.0));
  g.add(place(new THREE.BoxGeometry(0.3, 0.36, 0.22), mats.darkTeak, 0, 0.23, -0.34));
  g.add(makeSackMesh(mats, 0, -0.34, 0.41, 0.8));
  const gate = new THREE.Vector3(0, 0.3, 0);
  g.add(ribbonAlong(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.42, -0.24), new THREE.Vector3(0, 0.38, -0.12), gate]), mats.bamboo, 0.022));
  g.add(place(new THREE.BoxGeometry(0.2, 0.12, 0.12), mats.teak, gate.x, gate.y - 0.02, gate.z));
  const flap = place(new THREE.BoxGeometry(0.02, 0.14, 0.1), mats.gold, 0.04, gate.y + 0.06, gate.z);
  flap.rotation.z = -0.5;
  g.add(flap);
  forEach([-1, 1], (side) => {
    const end = new THREE.Vector3(side * 0.36, 0.24, 0.32);
    const mid = new THREE.Vector3(side * 0.2, 0.26, 0.14);
    g.add(ribbonAlong(new THREE.CatmullRomCurve3([gate.clone().add(new THREE.Vector3(side * 0.08, -0.02, 0.05)), mid, end]), mats.bamboo, 0.02));
    g.add(makeBakulMesh(mats, side * 0.36, 0.32, side < 0));
    g.add(beadPost(mats, side * 0.54, 0.05, side < 0 ? 2 : 1, side < 0 ? mats.ribbonTeal : mats.ribbonCoral));
  });
  return g;
}
