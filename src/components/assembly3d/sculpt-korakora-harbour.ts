import * as THREE from "three";
import { forEach } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { PIER_X, SHORE_X, berthsOf, numberPlate, type KorakoraMats } from "./sculpt-korakora-mats";
import { writeNum } from "./sculpt-korakora-example";

export type Side = "ternate" | "tidore";
/** Ternate lies on the left (−x), Tidore on the right (+x). */
export const sign = (side: Side) => (side === "ternate" ? -1 : 1);

/** Land top above the floor, its outer edge, and its depth from back to front. */
export const LAND_TOP = 0.18;
const LAND_OUT = 2.45;
const LAND_BACK = -2.15;
const LAND_FRONT = 1.75;

/** The strait itself: a sea bed under both islands and the blue water between their shores. */
export function buildStraitBase(root: THREE.Group, mats: KorakoraMats, floorY: number) {
  const { darkTeak, sand, sea } = mats;
  const width = LAND_OUT * 2 + 0.2;
  const depth = LAND_FRONT - LAND_BACK + 0.2;
  const midZ = (LAND_FRONT + LAND_BACK) / 2;
  root.add(place(new THREE.BoxGeometry(width, 0.2, depth), darkTeak, 0, floorY - 0.1, midZ));
  root.add(place(new THREE.BoxGeometry(SHORE_X * 2, 0.02, depth - 0.2), sand, 0, floorY + 0.01, midZ));
  const water = place(new THREE.BoxGeometry(SHORE_X * 2, 0.06, depth - 0.2), sea, 0, floorY + 0.05, midZ);
  water.castShadow = false;
  root.add(water);
}

/** A volcano cone with a darker summit, standing on the land. */
function volcano(mats: KorakoraMats, radius: number, height: number) {
  const { volcano: volcanoMat, rock } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.ConeGeometry(radius, height, 28), volcanoMat, 0, height / 2, 0));
  group.add(place(new THREE.ConeGeometry(radius * 0.28, height * 0.28, 20), rock, 0, height * 0.86, 0));
  return group;
}

/** A coconut palm: a leaning trunk and a crown of drooping leaves. */
function palm(mats: KorakoraMats, lean: number) {
  const { teak, grass } = mats;
  const group = new THREE.Group();
  const trunk = place(new THREE.CylinderGeometry(0.018, 0.026, 0.5, 8), teak, 0, 0.25, 0);
  trunk.rotation.z = lean;
  group.add(trunk);
  forEach([0, 1, 2, 3, 4], (i) => {
    const leaf = place(new THREE.BoxGeometry(0.22, 0.01, 0.05), grass, 0, 0, 0);
    leaf.position.set(-Math.sin(lean) * 0.5, 0.5, 0);
    leaf.rotation.set(0, (i * Math.PI * 2) / 5, -0.35);
    group.add(leaf);
  });
  return group;
}

/**
 * One harbour (step 1 Ternate, step 2 Tidore): the island's shore with palms and its volcano behind (Gamalama on
 * Ternate, Kiematubu on Tidore), and a row of finger piers into the strait, each with a numbered sign: Ternate's
 * berths 1 … 6, Tidore's berths −2 … 3.
 */
export function makeHarbour(mats: KorakoraMats, side: Side, floorY: number) {
  const { sand, grass, teak, darkTeak } = mats;
  const s = sign(side);
  const group = new THREE.Group();
  const landW = LAND_OUT - SHORE_X;
  const landX = s * (SHORE_X + landW / 2);
  const midZ = (LAND_FRONT + LAND_BACK) / 2;
  group.add(place(new THREE.BoxGeometry(landW, LAND_TOP, LAND_FRONT - LAND_BACK), sand, landX, floorY + LAND_TOP / 2, midZ));
  group.add(place(new THREE.BoxGeometry(landW - 0.35, 0.02, LAND_FRONT - LAND_BACK - 0.2), grass, landX + s * 0.17, floorY + LAND_TOP + 0.01, midZ));

  const peak = side === "ternate" ? volcano(mats, 0.5, 1.0) : volcano(mats, 0.46, 1.15);
  peak.position.set(s * 2.0, floorY + LAND_TOP, -1.62);
  group.add(peak);
  forEach([0.35, 0.95, 1.45], (z, i) => {
    const p = palm(mats, s * (0.15 + i * 0.05));
    p.position.set(s * (2.05 + (i % 2) * 0.2), floorY + LAND_TOP, z);
    group.add(p);
  });

  const deckY = floorY + 0.13;
  const pierLen = SHORE_X - PIER_X + 0.12;
  forEach(berthsOf(side), ({ v, z }) => {
    group.add(place(new THREE.BoxGeometry(pierLen, 0.03, 0.11), teak, s * (PIER_X + pierLen / 2), deckY, z));
    forEach([-1, 1], (k) => group.add(place(new THREE.CylinderGeometry(0.016, 0.016, 0.16, 8), darkTeak, s * PIER_X, deckY - 0.05, z + k * 0.05)));
    const plate = numberPlate(writeNum(v));
    plate.position.set(s * (SHORE_X + 0.16), floorY + LAND_TOP + 0.14, z);
    group.add(plate);
    group.add(place(new THREE.CylinderGeometry(0.01, 0.01, 0.1, 6), darkTeak, s * (SHORE_X + 0.16), floorY + LAND_TOP + 0.04, z - 0.005));
  });
  return group;
}
