import * as THREE from "three";
import { forEach, map, times } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { makeBakulMesh, makeMillBoard, makeSackMesh, type MillMats } from "./sculpt-mill-mats";

/** An ulin water wheel with paddles, axle along z, centred at height `y`. */
function waterWheel(mats: MillMats, radius: number, y: number) {
  const g = new THREE.Group();
  g.add(...map([-0.07, 0.07], (z) => place(new THREE.TorusGeometry(radius, 0.018, 8, 36), mats.darkTeak, 0, y, z)));
  g.add(
    ...times(6, (i) => {
      const spoke = place(new THREE.BoxGeometry(0.022, radius * 2, 0.022), mats.darkTeak, 0, y, 0);
      spoke.rotation.z = (i * Math.PI) / 6;
      return spoke;
    })
  );
  g.add(
    ...times(10, (i) => {
      const a = (i * 2 * Math.PI) / 10;
      const paddle = place(new THREE.BoxGeometry(0.12, 0.02, 0.18), mats.teak, Math.cos(a) * radius, y + Math.sin(a) * radius, 0);
      paddle.rotation.z = a + Math.PI / 2;
      return paddle;
    })
  );
  const hub = place(new THREE.CylinderGeometry(0.04, 0.04, 0.26, 12), mats.iron, 0, y, 0);
  hub.rotation.x = Math.PI / 2;
  g.add(hub);
  return g;
}

/**
 * Step 1 · the function as a black box: a closed mill house with the kincir turning in its water trough.
 * A sack goes in at the top hatch, one bakul comes out at the door; how it is milled inside does not matter.
 */
export function makeMillWheel(mats: MillMats) {
  const g = new THREE.Group();
  g.add(makeMillBoard(mats, 1.3, 0.9));
  const trough = place(new THREE.BoxGeometry(0.5, 0.06, 0.7), mats.water, -0.38, 0.08, 0);
  const house = place(new THREE.BoxGeometry(0.5, 0.42, 0.5), mats.darkTeak, 0.25, 0.26, 0);
  const roof = place(new THREE.ConeGeometry(0.42, 0.26, 4), mats.clothIndigo, 0.25, 0.6, 0);
  roof.rotation.y = Math.PI / 4;
  const hatch = place(new THREE.BoxGeometry(0.16, 0.04, 0.16), mats.gold, 0.25, 0.49, -0.12);
  const door = place(new THREE.BoxGeometry(0.16, 0.22, 0.02), mats.gold, 0.25, 0.16, 0.26);
  const wheel = waterWheel(mats, 0.3, 0.38);
  wheel.position.x = -0.38;
  g.add(trough, house, roof, hatch, door, wheel);
  g.add(makeSackMesh(mats, 0.25, -0.12, 0.51, 0.7), makeBakulMesh(mats, 0.25, 0.4, true));
  return g;
}

/**
 * Step 2 · the daerah asal: an ulin loft rack on two posts with four sacks of padi, one per argument.
 */
export function makeSackRack(mats: MillMats) {
  const g = new THREE.Group();
  g.add(makeMillBoard(mats, 1.3, 0.6));
  forEach([-0.58, 0.58], (x) => g.add(place(new THREE.BoxGeometry(0.06, 0.42, 0.06), mats.darkTeak, x, 0.26, 0)));
  g.add(place(new THREE.BoxGeometry(1.24, 0.04, 0.42), mats.teak, 0, 0.47, 0));
  g.add(...times(4, (i) => makeSackMesh(mats, -0.42 + i * 0.28, 0, 0.49)));
  g.add(place(new THREE.BoxGeometry(1.24, 0.03, 0.03), mats.gold, 0, 0.5, 0.2));
  return g;
}
