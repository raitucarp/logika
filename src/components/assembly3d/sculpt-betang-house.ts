import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import {
  BASE_Y,
  DOORS,
  FLOOR_Y,
  GAP,
  HALF_LENGTH,
  WALL_HEIGHT,
  WALL_Z,
  doorTexts,
  numberStrip,
  type BetangMaterials,
} from "./sculpt-betang-materials";

const RIDGE = { y: FLOOR_Y + WALL_HEIGHT + 0.4, z: -0.64 };
const EAVE_FRONT = { y: FLOOR_Y + WALL_HEIGHT + 0.08, z: -0.3 };
const EAVE_BACK = { y: FLOOR_Y + WALL_HEIGHT + 0.08, z: -0.98 };

interface First {
  readonly y: number;
  readonly z: number;
}

/** A slab between two (y, z) points along the whole house. */
function slab(material: THREE.Material, first: First, second: First) {
  const length = Math.hypot(second.y - first.y, second.z - first.z);
  const mesh = place(
    new THREE.BoxGeometry(HALF_LENGTH * 2, 0.04, length + 0.04),
    material,
    0,
    (first.y + second.y) / 2,
    (first.z + second.z) / 2
  );
  mesh.rotation.x = Math.atan2(first.y - second.y, second.z - first.z);
  return mesh;
}

/**
 * Step 1 · the frame of the betang: two rows of ironwood stilts standing in the bank, the long plank floor
 * with its open gallery in front, the back wall of the rooms, and the shingle roof over the rooms. Both
 * ends are cut open: the house runs on.
 */
export function makeBetangFrame(materials: BetangMaterials) {
  const { ulin, teak, darkTeak, bark, shingle } = materials;
  const group = new THREE.Group();
  const stiltHeight = FLOOR_Y - BASE_Y;
  const placeStiltPair = (x: number) => {
    const placeStilt = (z: number) =>
      group.add(place(new THREE.CylinderGeometry(0.035, 0.045, stiltHeight, 10), ulin, x, BASE_Y + stiltHeight / 2, z));
    return forEach([-0.85, 0.62], placeStilt);
  };
  forEach(range(-HALF_LENGTH + 0.2, HALF_LENGTH, 0.55), placeStiltPair);
  group.add(place(new THREE.BoxGeometry(HALF_LENGTH * 2, 0.05, 1.6), teak, 0, FLOOR_Y - 0.025, -0.1));
  const placePlankSeam = (x: number) =>
    group.add(place(new THREE.BoxGeometry(0.008, 0.052, 1.6), darkTeak, x, FLOOR_Y - 0.024, -0.1));
  forEach(range(-HALF_LENGTH + 0.05, HALF_LENGTH, 0.3), placePlankSeam);
  group.add(
    place(new THREE.BoxGeometry(HALF_LENGTH * 2, WALL_HEIGHT, 0.05), bark, 0, FLOOR_Y + WALL_HEIGHT / 2, WALL_Z - 0.025)
  );
  group.add(slab(shingle, RIDGE, EAVE_FRONT), slab(shingle, RIDGE, EAVE_BACK));
  const railLength = HALF_LENGTH - 0.2;
  const addSide = (side: number) =>
    group.add(
      place(new THREE.BoxGeometry(railLength, 0.025, 0.025), ulin, side * (0.2 + railLength / 2), FLOOR_Y + 0.24, 0.66)
    );
  forEach([-1, 1], addSide);
  const placeRailingPost = (x: number) => {
    if (Math.abs(x) < 0.2) return;
    group.add(place(new THREE.BoxGeometry(0.022, 0.24, 0.022), ulin, x, FLOOR_Y + 0.12, 0.66));
  };
  forEach(range(-HALF_LENGTH + 0.25, HALF_LENGTH, GAP), placeRailingPost);
  return group;
}

/** One bilik door: a dark ironwood frame around a plank leaf, a small sill below. */
function bilikDoor(materials: BetangMaterials, doorNumber: number) {
  const { ulin, elderDoor, doorLeaf, gold } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(0.3, 0.46, 0.02), ulin, 0, 0.23, 0));
  group.add(place(new THREE.BoxGeometry(0.23, 0.4, 0.024), doorNumber === 0 ? elderDoor : doorLeaf, 0, 0.21, 0.006));
  group.add(place(new THREE.SphereGeometry(0.012, 8, 6), gold, 0.07, 0.21, 0.022));
  group.add(place(new THREE.BoxGeometry(0.32, 0.02, 0.06), ulin, 0, 0.01, 0.02));
  return group;
}

const toPlankEnd = (side: number) => side * (DOORS.length / 2) * GAP + side * 0.16;

/**
 * Step 2 · the row of family rooms: one door per bilik along the wall, the right wing numbered 1, 2, 3, …,
 * the left wing −1, −2, −3, …, door 0 (red) at the middle, and a painted plank of numbers over them.
 */
export function makeBilikRow(materials: BetangMaterials) {
  const group = new THREE.Group();
  const placeBilikDoor = (otherDoor: number) => {
    const door = bilikDoor(materials, otherDoor);
    door.position.set(otherDoor * GAP, FLOOR_Y, WALL_Z + 0.012);
    group.add(door);
  };
  forEach(DOORS, placeBilikDoor);
  const strip = numberStrip(doorTexts(), "#fdf3dc", "#3b2a1e", GAP, 0.08);
  strip.position.set(0, FLOOR_Y + 0.52, WALL_Z + 0.01);
  group.add(strip);
  const placeGoldEndCap = (x: number) =>
    group.add(place(new THREE.BoxGeometry(0.05, 0.05, 0.05), materials.gold, x, FLOOR_Y + 0.52, WALL_Z + 0.01));
  forEach(map([-1, 1], toPlankEnd), placeGoldEndCap);
  return group;
}
