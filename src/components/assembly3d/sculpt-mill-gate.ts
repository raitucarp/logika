import * as THREE from "three";
import { forEach, times } from "lodash-es";
import { ribbonAlong } from "./sculpt-badge-ribbons";
import { place } from "./sculpt-mirror-shelf";
import { makeBakulMesh, makeMillBoard, makeSackMesh, type MillMaterials } from "./sculpt-mill-materials";

/** A marker post with `count` beads: two beads for the even branch, one for the odd branch. */
function beadPost(materials: MillMaterials, x: number, z: number, count: number, material: THREE.Material) {
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.016, 0.02, 0.36, 8), materials.darkTeak, x, 0.23, z));
  const placeIndex = (index: number) =>
    place(new THREE.SphereGeometry(0.035, 12, 10), material, x, 0.36 - index * 0.09, z);
  group.add(...times(count, placeIndex));
  return group;
}

/**
 * Step 6 · definition by cases: one chute runs from a sack into the pintu sorong, which sends it down
 * exactly one of two branches, the even branch (x/2) or the odd branch ((x + 1)/2). Never both, never neither.
 */
export function makeParityGate(materials: MillMaterials) {
  const { darkTeak, bamboo, teak, gold, ribbonTeal, ribbonCoral } = materials;
  const group = new THREE.Group();
  group.add(makeMillBoard(materials, 1.2, 1.0));
  group.add(place(new THREE.BoxGeometry(0.3, 0.36, 0.22), darkTeak, 0, 0.23, -0.34));
  group.add(makeSackMesh(materials, 0, -0.34, 0.41, 0.8));
  const gate = new THREE.Vector3(0, 0.3, 0);
  group.add(
    ribbonAlong(
      new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.42, -0.24), new THREE.Vector3(0, 0.38, -0.12), gate]),
      bamboo,
      0.022
    )
  );
  group.add(place(new THREE.BoxGeometry(0.2, 0.12, 0.12), teak, gate.x, gate.y - 0.02, gate.z));
  const flap = place(new THREE.BoxGeometry(0.02, 0.14, 0.1), gold, 0.04, gate.y + 0.06, gate.z);
  flap.rotation.z = -0.5;
  group.add(flap);
  const buildGateBranch = (side: number) => {
    const end = new THREE.Vector3(side * 0.36, 0.24, 0.32);
    const mid = new THREE.Vector3(side * 0.2, 0.26, 0.14);
    group.add(
      ribbonAlong(
        new THREE.CatmullRomCurve3([gate.clone().add(new THREE.Vector3(side * 0.08, -0.02, 0.05)), mid, end]),
        bamboo,
        0.02
      )
    );
    group.add(makeBakulMesh(materials, side * 0.36, 0.32, side < 0));
    group.add(beadPost(materials, side * 0.54, 0.05, side < 0 ? 2 : 1, side < 0 ? ribbonTeal : ribbonCoral));
  };
  forEach([-1, 1], buildGateBranch);
  return group;
}
