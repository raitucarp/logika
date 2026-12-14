import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import type { LontaraMats } from "./sculpt-lontara-mats";

/**
 * Puang Sitti's house on stilts in Soppeng: a plank floor raised on round posts, a woven bamboo wall
 * (dinding gamacca) along the back with a window, and a ladder down to the yard at the front.
 * `top` is the height of the floor surface, `half` half its width.
 */
export function buildStiltFloor(root: THREE.Group, mats: LontaraMats, top: number, half: number) {
  root.add(place(new THREE.BoxGeometry(half * 2, 0.22, half * 2), mats.darkTeak, 0, top - 0.11, 0));
  forEach([-1, 1], (s) => {
    root.add(place(new THREE.BoxGeometry(half * 2 + 0.12, 0.08, 0.12), mats.teak, 0, top + 0.02, s * half));
    root.add(place(new THREE.BoxGeometry(0.12, 0.08, half * 2), mats.teak, s * half, top + 0.02, 0));
  });
  const posts = map(range(9), (k) => {
    const [i, j] = [(k % 3) - 1, Math.floor(k / 3) - 1];
    return place(new THREE.CylinderGeometry(0.08, 0.09, 0.5, 12), mats.darkTeak, i * (half - 0.2), top - 0.46, j * (half - 0.2));
  });
  root.add(...posts, gamaccaWall(mats, top, half), ladder(mats, top, half));
}

/** The woven bamboo wall: vertical slats crossed by horizontal laths, with an open window to one side. */
function gamaccaWall(mats: LontaraMats, top: number, half: number) {
  const g = new THREE.Group();
  const z = -half - 0.04;
  forEach(range(-half + 0.1, half, 0.16), (x) => {
    const inWindow = x > 0.5 && x < 1.5;
    g.add(place(new THREE.BoxGeometry(0.12, inWindow ? 0.35 : 1.1, 0.03), mats.bamboo, x, top + (inWindow ? 0.18 : 0.55), z));
  });
  forEach([0.3, 0.7, 1.05], (y) => g.add(place(new THREE.BoxGeometry(half * 2, 0.04, 0.05), mats.rattan, 0, top + y, z + 0.03)));
  return g;
}

/** A ladder of seven rungs leaning from the front edge down to the yard. */
function ladder(mats: LontaraMats, top: number, half: number) {
  const g = new THREE.Group();
  forEach([-0.2, 0.2], (x) => g.add(place(new THREE.BoxGeometry(0.05, 0.05, 0.9), mats.teak, x, 0, 0)));
  forEach(range(7), (i) => g.add(place(new THREE.CylinderGeometry(0.018, 0.018, 0.4, 8), mats.teak, 0, 0, -0.4 + i * 0.13)));
  forEach(g.children.slice(2), (rung) => { rung.rotation.z = Math.PI / 2; });
  g.rotation.x = 0.75;
  g.position.set(-1.6, top - 0.3, half + 0.32);
  return g;
}

/** Daeng Mappe's pinisi in miniature: a teak hull, two masts and their gaff sails. */
export function makePinisiModel(mats: LontaraMats) {
  const g = new THREE.Group();
  const hull = place(new THREE.CylinderGeometry(0.11, 0.11, 0.7, 16, 1, false, 0, Math.PI), mats.teak, 0, 0.11, 0);
  hull.rotation.set(Math.PI, 0, Math.PI / 2);
  g.add(hull, place(new THREE.BoxGeometry(0.66, 0.015, 0.2), mats.darkTeak, 0, 0.115, 0));
  forEach([-0.13, 0.15], (x, i) => {
    g.add(place(new THREE.CylinderGeometry(0.008, 0.01, 0.5 - i * 0.06, 6), mats.darkTeak, x, 0.36 - i * 0.03, 0));
    const sail = place(new THREE.PlaneGeometry(0.2, 0.28 - i * 0.04), mats.sail, x + 0.1, 0.38 - i * 0.03, 0);
    g.add(sail);
  });
  return g;
}

/** A clay oil lamp and the letter Daeng Mappe brought: a paper roll tied with a red cord. */
export function makeLampAndLetter(mats: LontaraMats) {
  const g = new THREE.Group();
  g.add(place(new THREE.CylinderGeometry(0.07, 0.09, 0.07, 14), mats.clay, 0, 0.035, 0));
  g.add(place(new THREE.SphereGeometry(0.022, 10, 8), mats.lantern, 0, 0.1, 0));
  const roll = place(new THREE.CylinderGeometry(0.035, 0.035, 0.3, 14), mats.slips[0], 0.28, 0.035, 0.05);
  roll.rotation.z = Math.PI / 2;
  const cord = place(new THREE.TorusGeometry(0.037, 0.006, 6, 16), mats.forthThread, 0.28, 0.035, 0.05);
  cord.rotation.y = Math.PI / 2;
  g.add(roll, cord);
  return g;
}
