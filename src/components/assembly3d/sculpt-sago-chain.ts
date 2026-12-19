import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { belanga, cord, palung, sagoLog, type SagoMats } from "./sculpt-sago-mats";

/**
 * The festival chain on the deck, in deck coordinates (x across, z along): four trunks A = {a, b, c, d},
 * three troughs B = {p, q, r}, two pots C = {u, v}; f = a, b ↦ p, c ↦ q, d ↦ r and g = p ↦ u, q, r ↦ v.
 */
export const CHAIN = {
  ax: -1.95,
  bx: -0.35,
  cx: 1.05,
  aZ: [-1.95, -1.45, -0.95, -0.45],
  bZ: [-1.7, -1.2, -0.7],
  cZ: [-1.45, -0.95],
  zMid: -1.2,
  f: [0, 0, 1, 2],
  g: [0, 1, 1],
};

/** Heights (above the deck) of the top of a trunk, a trough and a pot, where the cords tie on. */
const TIE = { a: 0.44, b: 0.2, c: 0.36 };

/** A point of the chain relative to a group sitting at (x0, deck, zMid). */
const rel = (x: number, y: number, z: number, x0: number) => new THREE.Vector3(x - x0, y, z - CHAIN.zMid);

/** Step 1 · the domain A: four trunk sections, rasped open, on a bamboo rack. */
export function makeLogRack(mats: SagoMats) {
  const { bamboo } = mats;
  const group = new THREE.Group();
  forEach([-0.18, 0.18], (x) => {
    forEach([-0.85, 0.85], (z) => group.add(place(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 8), bamboo, x, 0.15, z)));
    const rail = place(new THREE.CylinderGeometry(0.02, 0.02, 1.8, 8), bamboo, x, 0.26, 0);
    rail.rotation.x = Math.PI / 2;
    group.add(rail);
  });
  forEach(CHAIN.aZ, (z) => {
    const log = sagoLog(mats);
    log.position.set(0, TIE.a - 0.08, z - CHAIN.zMid);
    group.add(log);
  });
  return group;
}

/** Step 2 · the codomain B and the function f: three troughs, and a teal cord from every trunk to its trough. */
export function makePalungRow(mats: SagoMats) {
  const group = new THREE.Group();
  forEach(CHAIN.bZ, (z) => {
    const t = palung(mats);
    t.position.set(0, 0, z - CHAIN.zMid);
    group.add(t);
  });
  group.add(...map(CHAIN.f, (j, i) => cord(mats.ribbonTeal, rel(CHAIN.ax + 0.22, TIE.a, CHAIN.aZ[i], CHAIN.bx), rel(CHAIN.bx - 0.26, TIE.b, CHAIN.bZ[j], CHAIN.bx), 0.18)));
  return group;
}

/** Step 3 · the set C and the function g: two pots on their hearths, and a coral cord from every trough to its pot. */
export function makeBelangaHearth(mats: SagoMats) {
  const group = new THREE.Group();
  forEach(CHAIN.cZ, (z) => {
    const pot = belanga(mats);
    pot.position.set(0, 0, z - CHAIN.zMid);
    group.add(pot);
  });
  group.add(...map(CHAIN.g, (k, j) => cord(mats.ribbonCoral, rel(CHAIN.bx + 0.26, TIE.b, CHAIN.bZ[j], CHAIN.cx), rel(CHAIN.cx - 0.16, TIE.c - 0.1, CHAIN.cZ[k], CHAIN.cx), 0.2)));
  return group;
}

/** Where step 1, 2 and 3 sit on the deck (x, z). */
export const CHAIN_SPOTS = {
  rack: [CHAIN.ax, CHAIN.zMid] as const,
  troughs: [CHAIN.bx, CHAIN.zMid] as const,
  pots: [CHAIN.cx, CHAIN.zMid] as const,
};
