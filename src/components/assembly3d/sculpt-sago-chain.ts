import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { belanga, cord, palung, sagoLog, type SagoMaterials } from "./sculpt-sago-materials";

/**
 * The festival chain on the deck, in deck coordinates (x across, z along): four trunks A = {a, b, c, d},
 * three troughs B = {p, q, r}, two pots C = {u, v}; f = a, b ↦ p, c ↦ q, d ↦ r and g = p ↦ u, q, r ↦ v.
 */
export const CHAIN = {
  troughX: -1.95,
  potX: -0.35,
  mouldX: 1.05,
  troughZ: [-1.95, -1.45, -0.95, -0.45],
  potZ: [-1.7, -1.2, -0.7],
  mouldZ: [-1.45, -0.95],
  zMid: -1.2,
  troughLinks: [0, 0, 1, 2],
  potLinks: [0, 1, 1],
};

/** Heights (above the deck) of the top of a trunk, a trough and a pot, where the cords tie on. */
const TIE = { troughHeight: 0.44, potHeight: 0.2, mouldHeight: 0.36 };

/** A point of the chain relative to a group sitting at (x0, deck, zMid). */
const relation = (x: number, y: number, z: number, x0: number) => new THREE.Vector3(x - x0, y, z - CHAIN.zMid);

/** Step 1 · the domain A: four trunk sections, rasped open, on a bamboo rack. */
export function makeLogRack(materials: SagoMaterials) {
  const { bamboo } = materials;
  const group = new THREE.Group();
  const placeRackRail = (x: number) => {
    const placeRackPost = (z: number) =>
      group.add(place(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 8), bamboo, x, 0.15, z));
    forEach([-0.85, 0.85], placeRackPost);
    const rail = place(new THREE.CylinderGeometry(0.02, 0.02, 1.8, 8), bamboo, x, 0.26, 0);
    rail.rotation.x = Math.PI / 2;
    group.add(rail);
  };
  forEach([-0.18, 0.18], placeRackRail);
  const placeTrunkSection = (z: number) => {
    const log = sagoLog(materials);
    log.position.set(0, TIE.troughHeight - 0.08, z - CHAIN.zMid);
    group.add(log);
  };
  forEach(CHAIN.troughZ, placeTrunkSection);
  return group;
}

/** Step 2 · the codomain B and the function f: three troughs, and a teal cord from every trunk to its trough. */
export function makePalungRow(materials: SagoMaterials) {
  const group = new THREE.Group();
  const placePalungTrough = (z: number) => {
    const otherGroup = palung(materials);
    otherGroup.position.set(0, 0, z - CHAIN.zMid);
    group.add(otherGroup);
  };
  forEach(CHAIN.potZ, placePalungTrough);
  const tieTrunkToTrough = (troughIndex: number, index: number) =>
    cord(
      materials.ribbonTeal,
      relation(CHAIN.troughX + 0.22, TIE.troughHeight, CHAIN.troughZ[index], CHAIN.potX),
      relation(CHAIN.potX - 0.26, TIE.potHeight, CHAIN.potZ[troughIndex], CHAIN.potX),
      0.18
    );
  group.add(...map(CHAIN.troughLinks, tieTrunkToTrough));
  return group;
}

/** Step 3 · the set C and the function g: two pots on their hearths, and a coral cord from every trough to its pot. */
export function makeBelangaHearth(materials: SagoMaterials) {
  const group = new THREE.Group();
  const placeBelangaPot = (z: number) => {
    const pot = belanga(materials);
    pot.position.set(0, 0, z - CHAIN.zMid);
    group.add(pot);
  };
  forEach(CHAIN.mouldZ, placeBelangaPot);
  const tieTroughToPot = (potIndex: number, index: number) =>
    cord(
      materials.ribbonCoral,
      relation(CHAIN.potX + 0.26, TIE.potHeight, CHAIN.potZ[index], CHAIN.mouldX),
      relation(CHAIN.mouldX - 0.16, TIE.mouldHeight - 0.1, CHAIN.mouldZ[potIndex], CHAIN.mouldX),
      0.2
    );
  group.add(...map(CHAIN.potLinks, tieTroughToPot));
  return group;
}

/** Where step 1, 2 and 3 sit on the deck (x, z). */
export const CHAIN_SPOTS = {
  rack: [CHAIN.troughX, CHAIN.zMid] as const,
  troughs: [CHAIN.potX, CHAIN.zMid] as const,
  pots: [CHAIN.mouldX, CHAIN.zMid] as const,
};
