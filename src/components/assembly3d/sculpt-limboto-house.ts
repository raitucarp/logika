import * as THREE from "three";
import { flatMap, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { HOUSE_AT, lift, type LimbotoMaterials } from "./sculpt-limboto-materials";

/** A gable roof: a triangular prism `w` wide and `d` deep with its ridge `h` above the eaves. */
export function gable(width: number, depth: number, height: number, material: THREE.Material) {
  const shape = new THREE.Shape([
    new THREE.Vector2(-width / 2, 0),
    new THREE.Vector2(width / 2, 0),
    new THREE.Vector2(0, height),
  ]);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geometry.translate(0, 0, -depth / 2);
  return new THREE.Mesh(geometry, material);
}

/**
 * A Gorontalo stilt house over the shallows: nine stilts from the lake bed, a plank floor at `floor`, walls with
 * a door and two windows, a ladder, and a zinc gable roof. Origin on the lake bed under the floor's centre.
 */
export function stiltHouse(materials: LimbotoMaterials, floor: number, width = 0.9, depth = 0.64) {
  const { darkTeak, plank, zinc, bamboo } = materials;
  const group = new THREE.Group();
  const createStilt = (column: number) => {
    const placeHouseStilt = (row: number) =>
      place(
        new THREE.CylinderGeometry(0.025, 0.03, floor, 8),
        darkTeak,
        (column * width) / 2.3,
        floor / 2,
        (row * depth) / 2.3
      );
    return map([-1, 0, 1], placeHouseStilt);
  };
  const stilts = flatMap([-1, 0, 1], createStilt);
  const deck = place(new THREE.BoxGeometry(width, 0.05, depth), darkTeak, 0, floor, 0);
  const walls = place(new THREE.BoxGeometry(width * 0.86, 0.42, depth * 0.82), plank, 0, floor + 0.235, 0);
  const door = place(
    new THREE.BoxGeometry(0.15, 0.28, 0.02),
    darkTeak,
    width * 0.15,
    floor + 0.17,
    depth * 0.41 + 0.01
  );
  const createWindow = (side: number) =>
    place(new THREE.BoxGeometry(0.02, 0.12, 0.14), darkTeak, side * width * 0.43 + side * 0.01, floor + 0.27, 0);
  const windows = map([-1, 1], createWindow);
  const roof = gable(width * 1.1, depth * 1.08, 0.32, zinc);
  roof.position.set(0, floor + 0.445, 0);
  const createRung = (index: number) =>
    place(new THREE.BoxGeometry(0.16, 0.02, 0.03), bamboo, width * 0.15, floor - 0.1 - index * 0.12, depth / 2 + 0.12);
  const rungs = map(range(4), createRung);
  group.add(...stilts, deck, walls, door, ...windows, roof, ...rungs);
  return group;
}

/**
 * Step 4 · Om Ilyas's stilt house, its floor at tanda 2, with a rope stretched level from the floor's edge to the
 * post: no flood has ever reached it, so the set of floods has an upper bound. `towardPost` is the post's offset
 * from the house (x, z). Origin on the lake bed under the house.
 */
export function makeBoundHouse(materials: LimbotoMaterials, towardPost: THREE.Vector3) {
  const group = stiltHouse(materials, lift(HOUSE_AT));
  const from = new THREE.Vector3(0.45, lift(HOUSE_AT), 0);
  const to = towardPost
    .clone()
    .setY(lift(HOUSE_AT))
    .add(new THREE.Vector3(-0.08, 0, 0));
  const rope = place(
    new THREE.CylinderGeometry(0.008, 0.008, from.distanceTo(to), 6),
    materials.ribbonRed,
    (from.x + to.x) / 2,
    lift(HOUSE_AT),
    (from.z + to.z) / 2
  );
  rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  group.add(rope);
  return group;
}
