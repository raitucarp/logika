import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { plate } from "./sculpt-cannon-mats";
import { RUNNING_SHORTS } from "@/components/formats/labs/cnt-math";
import { COUNT, GAP, HOUSE_W, PITCH, ROOF_TOP, SLOPE, WALL_H, EAVE, houseX, type PalangMats } from "./sculpt-palang-mats";

/** Length of the lane (a little past the first and last house). */
export const LANE_LEN = COUNT * GAP + 1.2;

/**
 * The kampung by Setu Babakan (not a part): sandy ground, the lake behind the houses, and a few trees
 * between lake and roofs.
 */
export function buildKampungGround(root: THREE.Group, floorY: number, mats: PalangMats) {
  const { sand, water, darkTeak, leaf } = mats;
  root.add(place(new THREE.BoxGeometry(5.4, 0.2, 3.4), sand, 0, floorY - 0.1, 0.1));
  root.add(place(new THREE.BoxGeometry(5.4, 0.06, 0.9), water, 0, floorY - 0.02, -1.6));
  forEach(range(-2, 3), (k) => {
    const x = k * 1.15 + 0.55;
    root.add(place(new THREE.CylinderGeometry(0.03, 0.04, 0.5, 6), darkTeak, x, floorY + 0.25, -1.0));
    root.add(place(new THREE.SphereGeometry(0.24, 12, 10), leaf, x, floorY + 0.6, -1.0));
  });
}

/**
 * Step 1 · the brick lane in front of the houses, and at its left end the bamboo palang pintu: two posts and
 * a bar across the way, where the bridegroom's party must answer before it may pass. Origin on the lane's centre.
 */
export function makeLane(mats: PalangMats) {
  const { brick, plinth, rattan, ribbonCoral } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(LANE_LEN, 0.03, 0.5), brick, 0, 0.015, 0));
  group.add(...map(range(Math.round(LANE_LEN / 0.25)), (i) => place(new THREE.BoxGeometry(0.01, 0.032, 0.5), plinth, -LANE_LEN / 2 + 0.25 * (i + 1), 0.016, 0)));
  const gateX = -LANE_LEN / 2 + 0.25;
  group.add(...map([-0.3, 0.3], (z) => place(new THREE.CylinderGeometry(0.035, 0.04, 0.7, 8), rattan, gateX, 0.35, z)));
  const bar = place(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 8), rattan, gateX, 0.55, 0);
  bar.rotation.x = Math.PI / 2;
  group.add(bar, ...map([-0.18, 0, 0.18], (z) => place(new THREE.BoxGeometry(0.02, 0.1, 0.06), ribbonCoral, gateX, 0.48, z)));
  return group;
}

/** One rumah kebaya: plinth, pastel walls, green door and windows, porch posts and railing, red gable roof with white teeth. */
function makeHouse(mats: PalangMats, i: number) {
  const { plinth, walls, door, teak, trim, roof } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(HOUSE_W + 0.08, 0.07, 0.84), plinth, 0, 0.035, 0));
  group.add(place(new THREE.BoxGeometry(HOUSE_W - 0.06, WALL_H, 0.48), walls[i % walls.length], 0, 0.07 + WALL_H / 2, -0.12));
  group.add(place(new THREE.BoxGeometry(0.18, 0.3, 0.02), door, 0, 0.22, 0.125));
  group.add(...map([-0.24, 0.24], (x) => place(new THREE.BoxGeometry(0.12, 0.12, 0.02), door, x, 0.32, 0.125)));
  group.add(...map([-1, 1], (side) => place(new THREE.BoxGeometry(0.03, WALL_H + 0.05, 0.03), teak, (side * HOUSE_W) / 2, 0.07 + WALL_H / 2, 0.36)));
  group.add(...map([-1, 1], (side) => place(new THREE.BoxGeometry(HOUSE_W / 2 - 0.12, 0.025, 0.02), trim, side * (HOUSE_W / 4 + 0.05), 0.18, 0.36)));
  forEach([-1, 1], (side) => {
    const slab = place(new THREE.BoxGeometry(HOUSE_W + 0.12, 0.03, SLOPE), roof, 0, ROOF_TOP - Math.sin(PITCH) * (SLOPE / 2), -0.05 + side * Math.cos(PITCH) * (SLOPE / 2));
    slab.rotation.x = side * PITCH;
    group.add(slab);
  });
  group.add(...map(range(8), (k) => {
    const tooth = place(new THREE.ConeGeometry(0.022, 0.055, 4), trim, -HOUSE_W / 2 + 0.03 + (k * (HOUSE_W - 0.06)) / 7, EAVE.y - 0.03, EAVE.z);
    tooth.rotation.x = Math.PI;
    return tooth;
  }));
  const tag = plate(RUNNING_SHORTS[i] ?? "", "#f1e3c4");
  tag.position.set(-0.2, 0.2, 0.4);
  group.add(tag);
  return group;
}

/** Step 2 · the Betawi houses b, m, j of the lane, the members x of the kampung A. Origin on the ground under the row's centre. */
export function makeHouses(mats: PalangMats) {
  const group = new THREE.Group();
  forEach(range(COUNT), (i) => {
    const h = makeHouse(mats, i);
    h.position.x = houseX(i);
    group.add(h);
  });
  return group;
}
