import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { card } from "./sculpt-begibung-mats";
import { FLOOR_TOP, M, SIDE, TAG, U, type TongkonanMats } from "./sculpt-tongkonan-mats";

/** The tongkonan's saddle roof seen from the side: a crescent that sweeps up at both ends like a boat's prow and stern. */
function roofGeometry(len: number, depth: number) {
  const height = len / 2;
  const s = new THREE.Shape();
  s.moveTo(-height, 0.95);
  s.quadraticCurveTo(0, 0.2, height, 0.95);
  s.lineTo(height - 0.22, 0.62);
  s.quadraticCurveTo(0, -0.08, -(height - 0.22), 0.62);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 24 });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

/**
 * The carpenters' yard in Toraja (not a part): packed earth, and behind it a finished tongkonan on its stilts with
 * a carved red wall and the sweeping roof, so the new floor is built in the shadow of an old house.
 */
export function buildYard(root: THREE.Group, floorY: number, mats: TongkonanMats) {
  const { ground, darkTeak, carvedWall, roof: roofMat } = mats;
  root.add(place(new THREE.BoxGeometry(6.6, 0.16, 4.8), ground, 0.2, floorY - 0.08, 0.1));
  const house = new THREE.Group();
  forEach(range(-2, 3), (i) => forEach([-1, 1], (side) => house.add(place(new THREE.CylinderGeometry(0.05, 0.06, 0.6, 10), darkTeak, i * 0.42, 0.3, side * 0.3))));
  house.add(place(new THREE.BoxGeometry(1.9, 0.06, 0.8), darkTeak, 0, 0.63, 0));
  const wall = place(new THREE.BoxGeometry(1.7, 0.55, 0.6), carvedWall, 0, 0.94, 0);
  const roof = place(roofGeometry(3.0, 1.0), roofMat, 0, 0.95, 0);
  house.add(wall, roof);
  house.position.set(-0.3, floorY, -2.15);
  root.add(house);
}

/**
 * Step 1 · the new floor: a square of 7 × 7 boards (side m = 7) on nine stilts, the seams between boards showing,
 * and a plate with its side in front. Origin on the yard under the floor's centre; the top is at FLOOR_TOP.
 */
export function makeFloor(mats: TongkonanMats) {
  const { plank, seam, darkTeak } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(SIDE, 0.08, SIDE), plank, 0, FLOOR_TOP - 0.04, 0));
  const seams = flatMap(range(1, M), (i) => [
    place(new THREE.BoxGeometry(0.012, 0.006, SIDE), seam, -SIDE / 2 + i * U, FLOOR_TOP + 0.002, 0),
    place(new THREE.BoxGeometry(SIDE, 0.006, 0.012), seam, 0, FLOOR_TOP + 0.002, -SIDE / 2 + i * U),
  ]);
  const stilts = flatMap([-1, 0, 1], (i) => map([-1, 0, 1], (j) =>
    place(new THREE.CylinderGeometry(0.05, 0.06, FLOOR_TOP - 0.08, 10), darkTeak, i * (SIDE / 2 - 0.1), (FLOOR_TOP - 0.08) / 2, j * (SIDE / 2 - 0.1))
  ));
  const plate = card(String(M), "#f4e6c4", "#3b2414", TAG.w, TAG.h);
  plate.position.set(0, FLOOR_TOP - 0.1, SIDE / 2 + 0.01);
  group.add(...seams, ...stilts, plate);
  return group;
}
