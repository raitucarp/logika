import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import type { LontaraMaterials } from "./sculpt-lontara-materials";

/**
 * Puang Sitti's house on stilts in Soppeng: a plank floor raised on round posts, a woven bamboo wall
 * (dinding gamacca) along the back with a window, and a ladder down to the yard at the front.
 * `top` is the height of the floor surface, `half` half its width.
 */
export function buildStiltFloor(root: THREE.Group, materials: LontaraMaterials, top: number, half: number) {
  const { darkTeak, teak } = materials;
  root.add(place(new THREE.BoxGeometry(half * 2, 0.22, half * 2), darkTeak, 0, top - 0.11, 0));
  const placeFloorBorder = (side: number) => {
    root.add(place(new THREE.BoxGeometry(half * 2 + 0.12, 0.08, 0.12), teak, 0, top + 0.02, side * half));
    root.add(place(new THREE.BoxGeometry(0.12, 0.08, half * 2), teak, side * half, top + 0.02, 0));
  };
  forEach([-1, 1], placeFloorBorder);
  const placePostIndex = (postIndex: number) => {
    const [column, row] = [(postIndex % 3) - 1, Math.floor(postIndex / 3) - 1];
    return place(
      new THREE.CylinderGeometry(0.08, 0.09, 0.5, 12),
      darkTeak,
      column * (half - 0.2),
      top - 0.46,
      row * (half - 0.2)
    );
  };
  const posts = map(range(9), placePostIndex);
  root.add(...posts, gamaccaWall(materials, top, half), ladder(materials, top, half));
}

/** The woven bamboo wall: vertical slats crossed by horizontal laths, with an open window to one side. */
function gamaccaWall(materials: LontaraMaterials, top: number, half: number) {
  const { bamboo, rattan } = materials;
  const group = new THREE.Group();
  const z = -half - 0.04;
  const placeBambooSlat = (x: number) => {
    const isInWindow = x > 0.5 && x < 1.5;
    group.add(
      place(new THREE.BoxGeometry(0.12, isInWindow ? 0.35 : 1.1, 0.03), bamboo, x, top + (isInWindow ? 0.18 : 0.55), z)
    );
  };
  forEach(range(-half + 0.1, half, 0.16), placeBambooSlat);
  const placeRattanLath = (y: number) =>
    group.add(place(new THREE.BoxGeometry(half * 2, 0.04, 0.05), rattan, 0, top + y, z + 0.03));
  forEach([0.3, 0.7, 1.05], placeRattanLath);
  return group;
}

const setRotationZ = ({ rotation }: THREE.Object3D) => {
  rotation.z = Math.PI / 2;
};

/** A ladder of seven rungs leaning from the front edge down to the yard. */
function ladder(materials: LontaraMaterials, top: number, half: number) {
  const { teak } = materials;
  const group = new THREE.Group();
  const placeLadderRail = (x: number) => group.add(place(new THREE.BoxGeometry(0.05, 0.05, 0.9), teak, x, 0, 0));
  forEach([-0.2, 0.2], placeLadderRail);
  const addIndex = (index: number) =>
    group.add(place(new THREE.CylinderGeometry(0.018, 0.018, 0.4, 8), teak, 0, 0, -0.4 + index * 0.13));
  forEach(range(7), addIndex);
  forEach(group.children.slice(2), setRotationZ);
  group.rotation.x = 0.75;
  group.position.set(-1.6, top - 0.3, half + 0.32);
  return group;
}

/** Daeng Mappe's pinisi in miniature: a teak hull, two masts and their gaff sails. */
export function makePinisiModel(materials: LontaraMaterials) {
  const { teak, darkTeak, sail: sailMaterial } = materials;
  const group = new THREE.Group();
  const hull = place(new THREE.CylinderGeometry(0.11, 0.11, 0.7, 16, 1, false, 0, Math.PI), teak, 0, 0.11, 0);
  hull.rotation.set(Math.PI, 0, Math.PI / 2);
  group.add(hull, place(new THREE.BoxGeometry(0.66, 0.015, 0.2), darkTeak, 0, 0.115, 0));
  const raisePinisiMast = (x: number, index: number) => {
    group.add(
      place(new THREE.CylinderGeometry(0.008, 0.01, 0.5 - index * 0.06, 6), darkTeak, x, 0.36 - index * 0.03, 0)
    );
    const sail = place(
      new THREE.PlaneGeometry(0.2, 0.28 - index * 0.04),
      sailMaterial,
      x + 0.1,
      0.38 - index * 0.03,
      0
    );
    group.add(sail);
  };
  forEach([-0.13, 0.15], raisePinisiMast);
  return group;
}

/** A clay oil lamp and the letter Daeng Mappe brought: a paper roll tied with a red cord. */
export function makeLampAndLetter(materials: LontaraMaterials) {
  const { clay, lantern, slips, forthThread } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.07, 0.09, 0.07, 14), clay, 0, 0.035, 0));
  group.add(place(new THREE.SphereGeometry(0.022, 10, 8), lantern, 0, 0.1, 0));
  const roll = place(new THREE.CylinderGeometry(0.035, 0.035, 0.3, 14), slips[0], 0.28, 0.035, 0.05);
  roll.rotation.z = Math.PI / 2;
  const cord = place(new THREE.TorusGeometry(0.037, 0.006, 6, 16), forthThread, 0.28, 0.035, 0.05);
  cord.rotation.y = Math.PI / 2;
  group.add(roll, cord);
  return group;
}
