import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { plate } from "./sculpt-cannon-materials";
import { RUNNING_SHORTS } from "@/components/formats/labs/count-math";
import {
  COUNT,
  GAP,
  HOUSE_WIDTH,
  PITCH,
  ROOF_TOP,
  SLOPE,
  WALL_HEIGHT,
  EAVE,
  houseX,
  type PalangMaterials,
} from "./sculpt-palang-materials";

/** Length of the lane (a little past the first and last house). */
export const LANE_LENGTH = COUNT * GAP + 1.2;

/**
 * The kampung by Setu Babakan (not a part): sandy ground, the lake behind the houses, and a few trees
 * between lake and roofs.
 */
export function buildKampungGround(root: THREE.Group, floorY: number, materials: PalangMaterials) {
  const { sand, water, darkTeak, leaf } = materials;
  root.add(place(new THREE.BoxGeometry(5.4, 0.2, 3.4), sand, 0, floorY - 0.1, 0.1));
  root.add(place(new THREE.BoxGeometry(5.4, 0.06, 0.9), water, 0, floorY - 0.02, -1.6));
  const plantLakesideTree = (index: number) => {
    const x = index * 1.15 + 0.55;
    root.add(place(new THREE.CylinderGeometry(0.03, 0.04, 0.5, 6), darkTeak, x, floorY + 0.25, -1.0));
    root.add(place(new THREE.SphereGeometry(0.24, 12, 10), leaf, x, floorY + 0.6, -1.0));
  };
  forEach(range(-2, 3), plantLakesideTree);
}

/**
 * Step 1 · the brick lane in front of the houses, and at its left end the bamboo palang pintu: two posts and
 * a bar across the way, where the bridegroom's party must answer before it may pass. Origin on the lane's centre.
 */
export function makeLane(materials: PalangMaterials) {
  const { brick, plinth, rattan, ribbonCoral } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(LANE_LENGTH, 0.03, 0.5), brick, 0, 0.015, 0));
  const placeIndex = (index: number) =>
    place(new THREE.BoxGeometry(0.01, 0.032, 0.5), plinth, -LANE_LENGTH / 2 + 0.25 * (index + 1), 0.016, 0);
  group.add(...map(range(Math.round(LANE_LENGTH / 0.25)), placeIndex));
  const gateX = -LANE_LENGTH / 2 + 0.25;
  const placeGatePost = (z: number) => place(new THREE.CylinderGeometry(0.035, 0.04, 0.7, 8), rattan, gateX, 0.35, z);
  group.add(...map([-0.3, 0.3], placeGatePost));
  const bar = place(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 8), rattan, gateX, 0.55, 0);
  bar.rotation.x = Math.PI / 2;
  const placeGateRibbon = (z: number) => place(new THREE.BoxGeometry(0.02, 0.1, 0.06), ribbonCoral, gateX, 0.48, z);
  group.add(bar, ...map([-0.18, 0, 0.18], placeGateRibbon));
  return group;
}

/** One rumah kebaya: plinth, pastel walls, green door and windows, porch posts and railing, red gable roof with white teeth. */
function makeHouse(materials: PalangMaterials, index: number) {
  const { plinth, walls, door, teak, trim, roof } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(HOUSE_WIDTH + 0.08, 0.07, 0.84), plinth, 0, 0.035, 0));
  group.add(
    place(
      new THREE.BoxGeometry(HOUSE_WIDTH - 0.06, WALL_HEIGHT, 0.48),
      walls[index % walls.length],
      0,
      0.07 + WALL_HEIGHT / 2,
      -0.12
    )
  );
  group.add(place(new THREE.BoxGeometry(0.18, 0.3, 0.02), door, 0, 0.22, 0.125));
  const placeHouseWindow = (x: number) => place(new THREE.BoxGeometry(0.12, 0.12, 0.02), door, x, 0.32, 0.125);
  group.add(...map([-0.24, 0.24], placeHouseWindow));
  const placePorchPost = (side: number) =>
    place(
      new THREE.BoxGeometry(0.03, WALL_HEIGHT + 0.05, 0.03),
      teak,
      (side * HOUSE_WIDTH) / 2,
      0.07 + WALL_HEIGHT / 2,
      0.36
    );
  group.add(...map([-1, 1], placePorchPost));
  const placePorchRailing = (side: number) =>
    place(
      new THREE.BoxGeometry(HOUSE_WIDTH / 2 - 0.12, 0.025, 0.02),
      trim,
      side * (HOUSE_WIDTH / 4 + 0.05),
      0.18,
      0.36
    );
  group.add(...map([-1, 1], placePorchRailing));
  const placeRoofSlope = (side: number) => {
    const slab = place(
      new THREE.BoxGeometry(HOUSE_WIDTH + 0.12, 0.03, SLOPE),
      roof,
      0,
      ROOF_TOP - Math.sin(PITCH) * (SLOPE / 2),
      -0.05 + side * Math.cos(PITCH) * (SLOPE / 2)
    );
    slab.rotation.x = side * PITCH;
    group.add(slab);
  };
  forEach([-1, 1], placeRoofSlope);
  const createTooth = (index: number) => {
    const tooth = place(
      new THREE.ConeGeometry(0.022, 0.055, 4),
      trim,
      -HOUSE_WIDTH / 2 + 0.03 + (index * (HOUSE_WIDTH - 0.06)) / 7,
      EAVE.y - 0.03,
      EAVE.z
    );
    tooth.rotation.x = Math.PI;
    return tooth;
  };
  group.add(...map(range(8), createTooth));
  const tag = plate(RUNNING_SHORTS[index] ?? "", "#f1e3c4");
  tag.position.set(-0.2, 0.2, 0.4);
  group.add(tag);
  return group;
}

/** Step 2 · the Betawi houses b, m, j of the lane, the members x of the kampung A. Origin on the ground under the row's centre. */
export function makeHouses(materials: PalangMaterials) {
  const group = new THREE.Group();
  const placeKampungHouse = (index: number) => {
    const otherGroup = makeHouse(materials, index);
    otherGroup.position.x = houseX(index);
    group.add(otherGroup);
  };
  forEach(range(COUNT), placeKampungHouse);
  return group;
}
