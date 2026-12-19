import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { BASE_Y, DOORS, FLOOR_Y, GAP, HALF_LEN, WALL_H, WALL_Z, doorTexts, numberStrip, type BetangMats } from "./sculpt-betang-mats";

const RIDGE = { y: FLOOR_Y + WALL_H + 0.4, z: -0.64 };
const EAVE_FRONT = { y: FLOOR_Y + WALL_H + 0.08, z: -0.3 };
const EAVE_BACK = { y: FLOOR_Y + WALL_H + 0.08, z: -0.98 };

/** A slab between two (y, z) points along the whole house. */
function slab(mat: THREE.Material, a: { readonly y: number; readonly z: number }, b: { readonly y: number; readonly z: number }) {
  const len = Math.hypot(b.y - a.y, b.z - a.z);
  const mesh = place(new THREE.BoxGeometry(HALF_LEN * 2, 0.04, len + 0.04), mat, 0, (a.y + b.y) / 2, (a.z + b.z) / 2);
  mesh.rotation.x = Math.atan2(a.y - b.y, b.z - a.z);
  return mesh;
}

/**
 * Step 1 · the frame of the betang: two rows of ironwood stilts standing in the bank, the long plank floor
 * with its open gallery in front, the back wall of the rooms, and the shingle roof over the rooms. Both
 * ends are cut open: the house runs on.
 */
export function makeBetangFrame(mats: BetangMats) {
  const { ulin, teak, darkTeak, bark, shingle } = mats;
  const group = new THREE.Group();
  const stiltH = FLOOR_Y - BASE_Y;
  forEach(range(-HALF_LEN + 0.2, HALF_LEN, 0.55), (x) =>
    forEach([-0.85, 0.62], (z) => group.add(place(new THREE.CylinderGeometry(0.035, 0.045, stiltH, 10), ulin, x, BASE_Y + stiltH / 2, z)))
  );
  group.add(place(new THREE.BoxGeometry(HALF_LEN * 2, 0.05, 1.6), teak, 0, FLOOR_Y - 0.025, -0.1));
  forEach(range(-HALF_LEN + 0.05, HALF_LEN, 0.3), (x) => group.add(place(new THREE.BoxGeometry(0.008, 0.052, 1.6), darkTeak, x, FLOOR_Y - 0.024, -0.1)));
  group.add(place(new THREE.BoxGeometry(HALF_LEN * 2, WALL_H, 0.05), bark, 0, FLOOR_Y + WALL_H / 2, WALL_Z - 0.025));
  group.add(slab(shingle, RIDGE, EAVE_FRONT), slab(shingle, RIDGE, EAVE_BACK));
  const railLen = HALF_LEN - 0.2;
  forEach([-1, 1], (side) => group.add(place(new THREE.BoxGeometry(railLen, 0.025, 0.025), ulin, side * (0.2 + railLen / 2), FLOOR_Y + 0.24, 0.66)));
  forEach(range(-HALF_LEN + 0.25, HALF_LEN, GAP), (x) => {
    if (Math.abs(x) < 0.2) return;
    group.add(place(new THREE.BoxGeometry(0.022, 0.24, 0.022), ulin, x, FLOOR_Y + 0.12, 0.66));
  });
  return group;
}

/** One bilik door: a dark ironwood frame around a plank leaf, a small sill below. */
function bilikDoor(mats: BetangMats, d: number) {
  const { ulin, elderDoor, doorLeaf, gold } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(0.3, 0.46, 0.02), ulin, 0, 0.23, 0));
  group.add(place(new THREE.BoxGeometry(0.23, 0.4, 0.024), d === 0 ? elderDoor : doorLeaf, 0, 0.21, 0.006));
  group.add(place(new THREE.SphereGeometry(0.012, 8, 6), gold, 0.07, 0.21, 0.022));
  group.add(place(new THREE.BoxGeometry(0.32, 0.02, 0.06), ulin, 0, 0.01, 0.02));
  return group;
}

/**
 * Step 2 · the row of family rooms: one door per bilik along the wall, the right wing numbered 1, 2, 3, …,
 * the left wing −1, −2, −3, …, door 0 (red) at the middle, and a painted plank of numbers over them.
 */
export function makeBilikRow(mats: BetangMats) {
  const group = new THREE.Group();
  forEach(DOORS, (d) => {
    const door = bilikDoor(mats, d);
    door.position.set(d * GAP, FLOOR_Y, WALL_Z + 0.012);
    group.add(door);
  });
  const strip = numberStrip(doorTexts(), "#fdf3dc", "#3b2a1e", GAP, 0.08);
  strip.position.set(0, FLOOR_Y + 0.52, WALL_Z + 0.01);
  group.add(strip);
  forEach(
    map([-1, 1], (side) => side * (DOORS.length / 2) * GAP + side * 0.16),
    (x) => group.add(place(new THREE.BoxGeometry(0.05, 0.05, 0.05), mats.gold, x, FLOOR_Y + 0.52, WALL_Z + 0.01))
  );
  return group;
}
