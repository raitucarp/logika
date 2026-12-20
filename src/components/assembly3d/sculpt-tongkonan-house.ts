import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { card } from "./sculpt-begibung-materials";
import { FLOOR_TOP, FLOOR_SIDE, SIDE, TAG, BOARD_WIDTH, type TongkonanMaterials } from "./sculpt-tongkonan-materials";

/** The tongkonan's saddle roof seen from the side: a crescent that sweeps up at both ends like a boat's prow and stern. */
function roofGeometry(length: number, depth: number) {
  const height = length / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-height, 0.95);
  shape.quadraticCurveTo(0, 0.2, height, 0.95);
  shape.lineTo(height - 0.22, 0.62);
  shape.quadraticCurveTo(0, -0.08, -(height - 0.22), 0.62);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 24 });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

/**
 * The carpenters' yard in Toraja (not a part): packed earth, and behind it a finished tongkonan on its stilts with
 * a carved red wall and the sweeping roof, so the new floor is built in the shadow of an old house.
 */
export function buildYard(root: THREE.Group, floorY: number, materials: TongkonanMaterials) {
  const { ground, darkTeak, carvedWall, roof: roofMaterial } = materials;
  root.add(place(new THREE.BoxGeometry(6.6, 0.16, 4.8), ground, 0.2, floorY - 0.08, 0.1));
  const house = new THREE.Group();
  const placeHouseStiltPair = (index: number) => {
    const addHouse = (side: number) =>
      house.add(place(new THREE.CylinderGeometry(0.05, 0.06, 0.6, 10), darkTeak, index * 0.42, 0.3, side * 0.3));
    return forEach([-1, 1], addHouse);
  };
  forEach(range(-2, 3), placeHouseStiltPair);
  house.add(place(new THREE.BoxGeometry(1.9, 0.06, 0.8), darkTeak, 0, 0.63, 0));
  const wall = place(new THREE.BoxGeometry(1.7, 0.55, 0.6), carvedWall, 0, 0.94, 0);
  const roof = place(roofGeometry(3.0, 1.0), roofMaterial, 0, 0.95, 0);
  house.add(wall, roof);
  house.position.set(-0.3, floorY, -2.15);
  root.add(house);
}

/**
 * Step 1 · the new floor: a square of 7 × 7 boards (side m = 7) on nine stilts, the seams between boards showing,
 * and a plate with its side in front. Origin on the yard under the floor's centre; the top is at FLOOR_TOP.
 */
export function makeFloor(materials: TongkonanMaterials) {
  const { plank, seam, darkTeak } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(SIDE, 0.08, SIDE), plank, 0, FLOOR_TOP - 0.04, 0));
  const createSeam = (index: number) => [
    place(new THREE.BoxGeometry(0.012, 0.006, SIDE), seam, -SIDE / 2 + index * BOARD_WIDTH, FLOOR_TOP + 0.002, 0),
    place(new THREE.BoxGeometry(SIDE, 0.006, 0.012), seam, 0, FLOOR_TOP + 0.002, -SIDE / 2 + index * BOARD_WIDTH),
  ];
  const seams = flatMap(range(1, FLOOR_SIDE), createSeam);
  const createStilt = (column: number) => {
    const placeFloorStilt = (row: number) =>
      place(
        new THREE.CylinderGeometry(0.05, 0.06, FLOOR_TOP - 0.08, 10),
        darkTeak,
        column * (SIDE / 2 - 0.1),
        (FLOOR_TOP - 0.08) / 2,
        row * (SIDE / 2 - 0.1)
      );
    return map([-1, 0, 1], placeFloorStilt);
  };
  const stilts = flatMap([-1, 0, 1], createStilt);
  const plate = card(String(FLOOR_SIDE), "#f4e6c4", "#3b2414", TAG.width, TAG.height);
  plate.position.set(0, FLOOR_TOP - 0.1, SIDE / 2 + 0.01);
  group.add(...seams, ...stilts, plate);
  return group;
}
