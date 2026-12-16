import * as THREE from "three";
import { map, range } from "lodash-es";
import { addAll } from "@/lib/three-add";

/** Materials of the Musi stage: river, banks, bamboo, timber logs, planks, the two houses, cargo and the level line. */
export function createRiverMats() {
  const std = (color: number, roughness = 0.7, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, ...extra });
  return {
    water: std(0x7f9a8a, 0.3, { transparent: true, opacity: 0.86 }),
    bank: std(0xb89b6e, 0.95),
    grass: std(0x7da25a, 0.9),
    bamboo: std(0xd8c27a, 0.55),
    bambooTie: std(0x7a5a32, 0.8),
    log: std(0xa8743f, 0.8),
    peg: std(0x4a2f1c, 0.7),
    plank: std(0xb98a52, 0.75),
    beam: std(0x7a5232, 0.7),
    wallUlu: std(0xf2e2c0, 0.85),
    wallIlir: std(0xdfeee6, 0.85),
    roofUlu: std(0xb5482f, 0.6, { emissive: 0xf0a43a, emissiveIntensity: 0 }),
    roofIlir: std(0x3f7f6f, 0.6, { emissive: 0xf0a43a, emissiveIntensity: 0 }),
    crate: std(0xc98b4a, 0.7),
    sack: std(0xe8dcc2, 0.95),
    float: std(0xf2b134, 0.4),
    line: std(0xe0a92e, 0.3, { emissive: 0xe0a92e, emissiveIntensity: 0.5 }),
    bridge: std(0xc23b2b, 0.5),
    post: std(0x5a3a22, 0.7),
    hit: new THREE.MeshBasicMaterial({ visible: false }),
  };
}

export type RiverMats = ReturnType<typeof createRiverMats>;

export const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
};

/** Size of each raft's deck, the deck's height above the waterline when empty, and how far one unit of load sinks it. */
export const RAFT = { w: 1.6, d: 1.2, deck: 0.16, sink: 0.028 };

/** A raft house's little house: walls, a door, and a gable roof (the roof material lights up on hover). */
export function makeHouse(wall: THREE.Material, roof: THREE.Material, beam: THREE.Material) {
  const g = new THREE.Group();
  const w = 0.86;
  const d = 0.5;
  const h = 0.42;
  const shape = new THREE.Shape([new THREE.Vector2(-d / 2 - 0.06, 0), new THREE.Vector2(d / 2 + 0.06, 0), new THREE.Vector2(0, 0.26)]);
  const roofGeo = new THREE.ExtrudeGeometry(shape, { depth: w + 0.12, bevelEnabled: false });
  const roofMesh = mesh(roofGeo, roof, -(w + 0.12) / 2, h, 0);
  roofMesh.rotation.y = Math.PI / 2;
  return addAll(
    g,
    mesh(new THREE.BoxGeometry(w, h, d), wall, 0, h / 2, 0),
    mesh(new THREE.BoxGeometry(0.16, 0.28, 0.02), beam, 0.18, 0.14, d / 2 + 0.01),
    mesh(new THREE.BoxGeometry(0.16, 0.12, 0.02), beam, -0.2, 0.24, d / 2 + 0.01),
    roofMesh
  );
}

/** A deck of planks laid across, at the deck height. */
export function makeDeck(mats: RiverMats) {
  const n = 9;
  const step = RAFT.w / n;
  return addAll(new THREE.Group(), ...map(range(n), (i) => mesh(new THREE.BoxGeometry(step - 0.015, 0.03, RAFT.d), mats.plank, -RAFT.w / 2 + step * (i + 0.5), RAFT.deck - 0.015, 0)));
}

/** A crate of pempek sitting on the deck (origin at its foot). */
export function makeCrate(mats: RiverMats) {
  const g = new THREE.Group();
  return addAll(
    g,
    mesh(new THREE.BoxGeometry(0.24, 0.15, 0.18), mats.crate, 0, 0.075, 0),
    mesh(new THREE.BoxGeometry(0.2, 0.05, 0.14), mats.sack, 0, 0.17, 0)
  );
}

/** A yellow jerrycan float, lashed at the raft's side on the water (origin at its centre). */
export function makeFloat(mats: RiverMats) {
  const g = new THREE.Group();
  return addAll(
    g,
    mesh(new THREE.BoxGeometry(0.14, 0.2, 0.22), mats.float, 0, 0, 0),
    mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.05, 10), mats.float, 0, 0.12, 0.06)
  );
}

/** Where the k-th crate stands on a deck (front half, three across, two deep) and the k-th float floats. */
export const crateSpot = (k: number) => new THREE.Vector3(-0.45 + (k % 3) * 0.45, RAFT.deck, 0.24 + Math.floor(k / 3) * 0.24);
export const floatSpot = (k: number) => new THREE.Vector3((k % 2 === 0 ? -1 : 1) * (RAFT.w / 2 + 0.09), 0.02, -0.38 + Math.floor(k / 2) * 0.38);
