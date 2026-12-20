import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import {
  AXIS_Y,
  COUNT,
  DECK_HEIGHT,
  GAP,
  LOG_LENGTH,
  LOG_RADIUS,
  TILT,
  cannonX,
  plate,
  type CannonMaterials,
} from "./sculpt-cannon-materials";

/** Where the river runs (z between the banks) and where the far bank begins. */
export const RIVER = { near: 0.15, far: -1.55 };

/** A small oil lamp on a bamboo post (pelita), lit for the festive night. */
function pelita(materials: CannonMaterials) {
  const { rattan, clay, lampOn } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.015, 0.018, 0.5, 8), rattan, 0, 0.25, 0));
  group.add(place(new THREE.CylinderGeometry(0.035, 0.03, 0.05, 12), clay, 0, 0.52, 0));
  group.add(place(new THREE.SphereGeometry(0.025, 10, 8), lampOn, 0, 0.57, 0));
  return group;
}

/**
 * The Kapuas at night (not a part): the near bank where the cannons stand, the wide dark river, and the
 * far bank with its stilt houses and lit windows, plus pelita lamps along the near bank.
 */
export function buildKapuasBank(root: THREE.Group, floorY: number, materials: CannonMaterials) {
  const { soil, water, darkTeak, teak, lampOn } = materials;
  const nearDepth = 2.5 - RIVER.near;
  root.add(place(new THREE.BoxGeometry(5.2, 0.2, nearDepth), soil, 0, floorY - 0.1, RIVER.near + nearDepth / 2));
  root.add(
    place(
      new THREE.BoxGeometry(5.2, 0.06, RIVER.near - RIVER.far),
      water,
      0,
      floorY - 0.12,
      (RIVER.near + RIVER.far) / 2
    )
  );
  root.add(place(new THREE.BoxGeometry(5.2, 0.24, 1.0), soil, 0, floorY - 0.08, RIVER.far - 0.5));
  const placeFarHouse = (index: number) => {
    const x = index * 1.0 - 0.3;
    const house = new THREE.Group();
    const placeStiltX = (stiltX: number) =>
      place(new THREE.CylinderGeometry(0.015, 0.015, 0.2, 6), darkTeak, stiltX, 0.1, 0);
    house.add(...map([-0.18, 0.18], placeStiltX));
    house.add(place(new THREE.BoxGeometry(0.5, 0.28, 0.32), teak, 0, 0.34, 0));
    const roof = place(new THREE.ConeGeometry(0.38, 0.18, 4), darkTeak, 0, 0.57, 0);
    roof.rotation.y = Math.PI / 4;
    house.add(roof, place(new THREE.PlaneGeometry(0.09, 0.09), lampOn, 0.1, 0.36, 0.165));
    house.position.set(x, floorY + 0.04, RIVER.far - 0.75);
    root.add(house);
  };
  forEach(range(-2, 3), placeFarHouse);
  const placePelitaLamp = (x: number) => {
    const group = pelita(materials);
    group.position.set(x, floorY, 2.05);
    root.add(group);
  };
  forEach([-2.3, -0.9, 0.9, 2.3], placePelitaLamp);
}

/** Step 1 · the deck on the near bank: planks and, for each cannon, a pair of cradles. Origin on the ground, deck top at DECK_H. */
export function makeDeck(materials: CannonMaterials) {
  const { teak, darkTeak } = materials;
  const group = new THREE.Group();
  const width = COUNT * GAP + 0.4;
  const placeIndex = (index: number) =>
    place(new THREE.BoxGeometry(width, DECK_HEIGHT, 0.13), teak, 0, DECK_HEIGHT / 2, -0.52 + index * 0.13);
  group.add(...map(range(9), placeIndex));
  const placeSide = (side: number) =>
    place(new THREE.BoxGeometry(0.06, DECK_HEIGHT + 0.02, 1.2), darkTeak, (side * width) / 2, DECK_HEIGHT / 2, 0.0);
  group.add(...map([-1, 1], placeSide));
  const placeCradlePair = (index: number) => {
    const placeCannonCradle = (z: number) =>
      place(
        new THREE.BoxGeometry(0.22, AXIS_Y - LOG_RADIUS * 0.4, 0.05),
        darkTeak,
        cannonX(index),
        DECK_HEIGHT + (AXIS_Y - LOG_RADIUS * 0.4) / 2,
        z
      );
    return map([-0.22, 0.22], placeCannonCradle);
  };
  group.add(...flatMap(range(1, COUNT + 1), placeCradlePair));
  return group;
}

/** Step 2 · six log cannons, hollowed trunks bound with rattan, pointing up over the river, each with its number plate. */
export function makeCannons(materials: CannonMaterials) {
  const { log: logMaterial, iron, rattan } = materials;
  const group = new THREE.Group();
  const buildLogCannon = (index: number) => {
    const barrel = new THREE.Group();
    const log = place(new THREE.CylinderGeometry(LOG_RADIUS, LOG_RADIUS * 1.08, LOG_LENGTH, 18), logMaterial, 0, 0, 0);
    log.rotation.x = Math.PI / 2;
    const mouth = place(new THREE.CircleGeometry(LOG_RADIUS * 0.7, 16), iron, 0, 0, -LOG_LENGTH / 2 - 0.002);
    mouth.rotation.y = Math.PI;
    const placeRattanBand = (z: number) =>
      place(new THREE.TorusGeometry(LOG_RADIUS + 0.006, 0.012, 6, 20), rattan, 0, 0, z);
    barrel.add(log, mouth, ...map([-0.3, 0, 0.3], placeRattanBand));
    barrel.rotation.x = TILT;
    barrel.position.set(cannonX(index), DECK_HEIGHT + AXIS_Y, 0);
    const tag = plate(String(index), "#f1e3c4");
    tag.position.set(cannonX(index), DECK_HEIGHT + 0.07, 0.3);
    group.add(barrel, tag);
  };
  forEach(range(1, COUNT + 1), buildLogCannon);
  return group;
}
