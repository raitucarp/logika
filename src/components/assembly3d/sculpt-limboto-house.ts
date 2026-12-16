import * as THREE from "three";
import { flatMap, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { HOUSE_AT, lift, type LimbotoMats } from "./sculpt-limboto-mats";

/** A gable roof: a triangular prism `w` wide and `d` deep with its ridge `h` above the eaves. */
export function gable(w: number, d: number, h: number, mat: THREE.Material) {
  const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]);
  const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  geo.translate(0, 0, -d / 2);
  return new THREE.Mesh(geo, mat);
}

/**
 * A Gorontalo stilt house over the shallows: nine stilts from the lake bed, a plank floor at `floor`, walls with
 * a door and two windows, a ladder, and a zinc gable roof. Origin on the lake bed under the floor's centre.
 */
export function stiltHouse(m: LimbotoMats, floor: number, w = 0.9, d = 0.64) {
  const g = new THREE.Group();
  const stilts = flatMap([-1, 0, 1], (i) => map([-1, 0, 1], (j) => place(new THREE.CylinderGeometry(0.025, 0.03, floor, 8), m.darkTeak, (i * w) / 2.3, floor / 2, (j * d) / 2.3)));
  const deck = place(new THREE.BoxGeometry(w, 0.05, d), m.darkTeak, 0, floor, 0);
  const walls = place(new THREE.BoxGeometry(w * 0.86, 0.42, d * 0.82), m.plank, 0, floor + 0.235, 0);
  const door = place(new THREE.BoxGeometry(0.15, 0.28, 0.02), m.darkTeak, w * 0.15, floor + 0.17, d * 0.41 + 0.01);
  const windows = map([-1, 1], (s) => place(new THREE.BoxGeometry(0.02, 0.12, 0.14), m.darkTeak, s * w * 0.43 + s * 0.01, floor + 0.27, 0));
  const roof = gable(w * 1.1, d * 1.08, 0.32, m.zinc);
  roof.position.set(0, floor + 0.445, 0);
  const rungs = map(range(4), (i) => place(new THREE.BoxGeometry(0.16, 0.02, 0.03), m.bamboo, w * 0.15, floor - 0.1 - i * 0.12, d / 2 + 0.12));
  g.add(...stilts, deck, walls, door, ...windows, roof, ...rungs);
  return g;
}

/**
 * Step 4 · Om Ilyas's stilt house, its floor at tanda 2, with a rope stretched level from the floor's edge to the
 * post: no flood has ever reached it, so the set of floods has an upper bound. `towardPost` is the post's offset
 * from the house (x, z). Origin on the lake bed under the house.
 */
export function makeBoundHouse(m: LimbotoMats, towardPost: THREE.Vector3) {
  const g = stiltHouse(m, lift(HOUSE_AT));
  const from = new THREE.Vector3(0.45, lift(HOUSE_AT), 0);
  const to = towardPost.clone().setY(lift(HOUSE_AT)).add(new THREE.Vector3(-0.08, 0, 0));
  const rope = place(new THREE.CylinderGeometry(0.008, 0.008, from.distanceTo(to), 6), m.ribbonRed, (from.x + to.x) / 2, lift(HOUSE_AT), (from.z + to.z) / 2);
  rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  g.add(rope);
  return g;
}
