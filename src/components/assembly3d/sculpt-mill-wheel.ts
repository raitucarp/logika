import * as THREE from "three";
import { forEach, map, times } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { makeBakulMesh, makeMillBoard, makeSackMesh, type MillMaterials } from "./sculpt-mill-materials";

/** An ulin water wheel with paddles, axle along z, centred at height `y`. */
function waterWheel(materials: MillMaterials, radius: number, y: number) {
  const { darkTeak, teak, iron } = materials;
  const group = new THREE.Group();
  const placeWheelRim = (z: number) => place(new THREE.TorusGeometry(radius, 0.018, 8, 36), darkTeak, 0, y, z);
  group.add(...map([-0.07, 0.07], placeWheelRim));
  const createSpoke = (index: number) => {
    const spoke = place(new THREE.BoxGeometry(0.022, radius * 2, 0.022), darkTeak, 0, y, 0);
    spoke.rotation.z = (index * Math.PI) / 6;
    return spoke;
  };
  group.add(...times(6, createSpoke));
  const createPaddle = (index: number) => {
    const angle = (index * 2 * Math.PI) / 10;
    const paddle = place(
      new THREE.BoxGeometry(0.12, 0.02, 0.18),
      teak,
      Math.cos(angle) * radius,
      y + Math.sin(angle) * radius,
      0
    );
    paddle.rotation.z = angle + Math.PI / 2;
    return paddle;
  };
  group.add(...times(10, createPaddle));
  const hub = place(new THREE.CylinderGeometry(0.04, 0.04, 0.26, 12), iron, 0, y, 0);
  hub.rotation.x = Math.PI / 2;
  group.add(hub);
  return group;
}

/**
 * Step 1 · the function as a black box: a closed mill house with the kincir turning in its water trough.
 * A sack goes in at the top hatch, one bakul comes out at the door; how it is milled inside does not matter.
 */
export function makeMillWheel(materials: MillMaterials) {
  const { water, darkTeak, clothIndigo, gold } = materials;
  const group = new THREE.Group();
  group.add(makeMillBoard(materials, 1.3, 0.9));
  const trough = place(new THREE.BoxGeometry(0.5, 0.06, 0.7), water, -0.38, 0.08, 0);
  const house = place(new THREE.BoxGeometry(0.5, 0.42, 0.5), darkTeak, 0.25, 0.26, 0);
  const roof = place(new THREE.ConeGeometry(0.42, 0.26, 4), clothIndigo, 0.25, 0.6, 0);
  roof.rotation.y = Math.PI / 4;
  const hatch = place(new THREE.BoxGeometry(0.16, 0.04, 0.16), gold, 0.25, 0.49, -0.12);
  const door = place(new THREE.BoxGeometry(0.16, 0.22, 0.02), gold, 0.25, 0.16, 0.26);
  const wheel = waterWheel(materials, 0.3, 0.38);
  wheel.position.x = -0.38;
  group.add(trough, house, roof, hatch, door, wheel);
  group.add(makeSackMesh(materials, 0.25, -0.12, 0.51, 0.7), makeBakulMesh(materials, 0.25, 0.4, true));
  return group;
}

/**
 * Step 2 · the daerah asal: an ulin loft rack on two posts with four sacks of padi, one per argument.
 */
export function makeSackRack(materials: MillMaterials) {
  const { darkTeak, teak, gold } = materials;
  const group = new THREE.Group();
  group.add(makeMillBoard(materials, 1.3, 0.6));
  const placeRackPost = (x: number) => group.add(place(new THREE.BoxGeometry(0.06, 0.42, 0.06), darkTeak, x, 0.26, 0));
  forEach([-0.58, 0.58], placeRackPost);
  group.add(place(new THREE.BoxGeometry(1.24, 0.04, 0.42), teak, 0, 0.47, 0));
  const createPadiSack = (index: number) => makeSackMesh(materials, -0.42 + index * 0.28, 0, 0.49);
  group.add(...times(4, createPadiSack));
  group.add(place(new THREE.BoxGeometry(1.24, 0.03, 0.03), gold, 0, 0.5, 0.2));
  return group;
}
