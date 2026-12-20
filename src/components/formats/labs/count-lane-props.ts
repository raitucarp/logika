import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { mesh } from "./red-bank-props";
import { addAll } from "@/lib/three-add";
import { makeUmbul, WALLS } from "./count-lane-props-helpers";
import { ROOF_TOP } from "./count-lane-ribbon";

/** Spacing of the houses along the lane, a house's size, where the lane runs and how high the roofs reach (scene units). */
export const GAP = 1.3;
export const HOUSE_WIDTH = 0.86;
export const WALL_HEIGHT = 0.5;
export const LANE_Z = 0.86;
export const LABEL_Z = 1.42;
export const RIBBONS = [0xd9543a, 0x2f8f6a, 0x3b5fa8, 0xc08a2e, 0x8a3fa0, 0x1f8f8a];

export const houseX = (houseCount: number, index: number) => (index - (houseCount - 1) / 2) * GAP;

export interface HouseParts {
  readonly group: THREE.Group;
  readonly wall: THREE.MeshStandardMaterial;
  readonly lantern: THREE.MeshStandardMaterial;
  /** The umbul-umbul raised when the house is on the list nobody holds. */
  readonly flag: THREE.Group;
  readonly hit: THREE.Mesh;
}

/**
 * A Betawi house (rumah kebaya): a stone plinth, pastel walls with a green door, a front porch with a low
 * railing (langkan), a terracotta gable roof with a fringe of white teeth (gigi balang) along its eave, a red
 * lantern under the eave and a rolled guest list pinned over the door. Its front faces +z; origin on the ground.
 */
export function makeHouse(index: number): HouseParts {
  const group = new THREE.Group();
  const wall = new THREE.MeshStandardMaterial({
    color: WALLS[index % WALLS.length],
    roughness: 0.85,
    emissive: 0x000000,
  });
  const wood = new THREE.MeshStandardMaterial({ color: 0x2f6b4a, roughness: 0.6 });
  const roof = new THREE.MeshStandardMaterial({ color: 0xa8432f, roughness: 0.75, side: THREE.DoubleSide });
  const white = new THREE.MeshStandardMaterial({ color: 0xf8f4ea, roughness: 0.6 });
  group.add(
    mesh(
      new THREE.BoxGeometry(HOUSE_WIDTH + 0.08, 0.08, 0.92),
      new THREE.MeshStandardMaterial({ color: 0xb9a58a, roughness: 0.9 }),
      0,
      0.04,
      0
    )
  );
  group.add(mesh(new THREE.BoxGeometry(HOUSE_WIDTH - 0.06, WALL_HEIGHT, 0.52), wall, 0, 0.08 + WALL_HEIGHT / 2, -0.14));
  group.add(mesh(new THREE.BoxGeometry(0.2, 0.34, 0.02), wood, 0, 0.25, 0.125));
  const createWindow = (x: number) => mesh(new THREE.BoxGeometry(0.14, 0.14, 0.02), wood, x, 0.36, 0.125);
  addAll(group, ...map([-0.27, 0.27], createWindow));
  const createPorchPost = (side: number) =>
    mesh(
      new THREE.BoxGeometry(0.035, WALL_HEIGHT + 0.06, 0.035),
      wood,
      (side * HOUSE_WIDTH) / 2,
      0.08 + WALL_HEIGHT / 2,
      0.4
    );
  addAll(group, ...map([-1, 1], createPorchPost));
  const createRailing = (side: number) =>
    mesh(new THREE.BoxGeometry(HOUSE_WIDTH / 2 - 0.14, 0.03, 0.02), white, side * (HOUSE_WIDTH / 4 + 0.06), 0.2, 0.4);
  addAll(group, ...map([-1, 1], createRailing));
  const pitch = 0.62;
  const half = 0.62;
  const addRoofSlab = (side: number) => {
    const slab = mesh(
      new THREE.BoxGeometry(HOUSE_WIDTH + 0.14, 0.03, half),
      roof,
      0,
      ROOF_TOP - Math.sin(pitch) * (half / 2),
      -0.05 + side * Math.cos(pitch) * (half / 2)
    );
    slab.rotation.x = side * pitch;
    group.add(slab);
  };
  forEach([-1, 1], addRoofSlab);
  const eaveY = ROOF_TOP - Math.sin(pitch) * half - 0.02;
  const eaveZ = -0.05 + Math.cos(pitch) * half;
  const createTooth = (index: number) => {
    const tooth = mesh(
      new THREE.ConeGeometry(0.025, 0.06, 4),
      white,
      -HOUSE_WIDTH / 2 + 0.02 + (index * (HOUSE_WIDTH - 0.04)) / 8,
      eaveY - 0.03,
      eaveZ
    );
    tooth.rotation.x = Math.PI;
    return tooth;
  };
  addAll(group, ...map(range(9), createTooth));
  const lantern = new THREE.MeshStandardMaterial({
    color: 0x6b3a30,
    emissive: 0xff6a3a,
    emissiveIntensity: 0,
    roughness: 0.5,
  });
  group.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.08, 4), wood, 0.3, eaveY - 0.06, eaveZ - 0.06));
  group.add(mesh(new THREE.SphereGeometry(0.055, 14, 10), lantern, 0.3, eaveY - 0.14, eaveZ - 0.06));
  const scroll = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.2, 12), white, 0, 0.47, 0.14);
  scroll.rotation.z = Math.PI / 2;
  group.add(
    scroll,
    mesh(
      new THREE.TorusGeometry(0.027, 0.006, 6, 12),
      new THREE.MeshStandardMaterial({ color: 0xd9543a }),
      0,
      0.47,
      0.14
    )
  );
  const flag = makeUmbul();
  flag.position.set(-HOUSE_WIDTH / 2 - 0.12, 0, 0.42);
  group.add(flag);
  const hit = mesh(
    new THREE.BoxGeometry(HOUSE_WIDTH + 0.1, ROOF_TOP + 0.05, 1.0),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    0,
    ROOF_TOP / 2,
    0
  );
  hit.userData.key = index;
  group.add(hit);
  return { group, wall, lantern, flag, hit };
}
