import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { AXIS_Y, COUNT, DECK_H, GAP, LOG_LEN, LOG_R, TILT, cannonX, plate, type CannonMats } from "./sculpt-cannon-mats";

/** Where the river runs (z between the banks) and where the far bank begins. */
export const RIVER = { near: 0.15, far: -1.55 };

/** A small oil lamp on a bamboo post (pelita), lit for the festive night. */
function pelita(mats: CannonMats) {
  const g = new THREE.Group();
  g.add(place(new THREE.CylinderGeometry(0.015, 0.018, 0.5, 8), mats.rattan, 0, 0.25, 0));
  g.add(place(new THREE.CylinderGeometry(0.035, 0.03, 0.05, 12), mats.clay, 0, 0.52, 0));
  g.add(place(new THREE.SphereGeometry(0.025, 10, 8), mats.lampOn, 0, 0.57, 0));
  return g;
}

/**
 * The Kapuas at night (not a part): the near bank where the cannons stand, the wide dark river, and the
 * far bank with its stilt houses and lit windows, plus pelita lamps along the near bank.
 */
export function buildKapuasBank(root: THREE.Group, floorY: number, mats: CannonMats) {
  const nearDepth = 2.5 - RIVER.near;
  root.add(place(new THREE.BoxGeometry(5.2, 0.2, nearDepth), mats.soil, 0, floorY - 0.1, RIVER.near + nearDepth / 2));
  root.add(place(new THREE.BoxGeometry(5.2, 0.06, RIVER.near - RIVER.far), mats.water, 0, floorY - 0.12, (RIVER.near + RIVER.far) / 2));
  root.add(place(new THREE.BoxGeometry(5.2, 0.24, 1.0), mats.soil, 0, floorY - 0.08, RIVER.far - 0.5));
  forEach(range(-2, 3), (i) => {
    const x = i * 1.0 - 0.3;
    const house = new THREE.Group();
    house.add(...map([-0.18, 0.18], (dx) => place(new THREE.CylinderGeometry(0.015, 0.015, 0.2, 6), mats.darkTeak, dx, 0.1, 0)));
    house.add(place(new THREE.BoxGeometry(0.5, 0.28, 0.32), mats.teak, 0, 0.34, 0));
    const roof = place(new THREE.ConeGeometry(0.38, 0.18, 4), mats.darkTeak, 0, 0.57, 0);
    roof.rotation.y = Math.PI / 4;
    house.add(roof, place(new THREE.PlaneGeometry(0.09, 0.09), mats.lampOn, 0.1, 0.36, 0.165));
    house.position.set(x, floorY + 0.04, RIVER.far - 0.75);
    root.add(house);
  });
  forEach([-2.3, -0.9, 0.9, 2.3], (x) => {
    const p = pelita(mats);
    p.position.set(x, floorY, 2.05);
    root.add(p);
  });
}

/** Step 1 · the deck on the near bank: planks and, for each cannon, a pair of cradles. Origin on the ground, deck top at DECK_H. */
export function makeDeck(mats: CannonMats) {
  const g = new THREE.Group();
  const w = COUNT * GAP + 0.4;
  g.add(...map(range(9), (i) => place(new THREE.BoxGeometry(w, DECK_H, 0.13), mats.teak, 0, DECK_H / 2, -0.52 + i * 0.13)));
  g.add(...map([-1, 1], (s) => place(new THREE.BoxGeometry(0.06, DECK_H + 0.02, 1.2), mats.darkTeak, (s * w) / 2, DECK_H / 2, 0.0)));
  g.add(
    ...flatMap(range(1, COUNT + 1), (n) =>
      map([-0.22, 0.22], (z) => place(new THREE.BoxGeometry(0.22, AXIS_Y - LOG_R * 0.4, 0.05), mats.darkTeak, cannonX(n), DECK_H + (AXIS_Y - LOG_R * 0.4) / 2, z))
    )
  );
  return g;
}

/** Step 2 · six log cannons, hollowed trunks bound with rattan, pointing up over the river, each with its number plate. */
export function makeCannons(mats: CannonMats) {
  const g = new THREE.Group();
  forEach(range(1, COUNT + 1), (n) => {
    const barrel = new THREE.Group();
    const log = place(new THREE.CylinderGeometry(LOG_R, LOG_R * 1.08, LOG_LEN, 18), mats.log, 0, 0, 0);
    log.rotation.x = Math.PI / 2;
    const mouth = place(new THREE.CircleGeometry(LOG_R * 0.7, 16), mats.iron, 0, 0, -LOG_LEN / 2 - 0.002);
    mouth.rotation.y = Math.PI;
    barrel.add(log, mouth, ...map([-0.3, 0, 0.3], (z) => place(new THREE.TorusGeometry(LOG_R + 0.006, 0.012, 6, 20), mats.rattan, 0, 0, z)));
    barrel.rotation.x = TILT;
    barrel.position.set(cannonX(n), DECK_H + AXIS_Y, 0);
    const tag = plate(String(n), "#f1e3c4");
    tag.position.set(cannonX(n), DECK_H + 0.07, 0.3);
    g.add(barrel, tag);
  });
  return g;
}
