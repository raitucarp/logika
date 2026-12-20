import * as THREE from "three";
import { map, range } from "lodash-es";
import { addAll } from "@/lib/three-add";

/** Materials of the Musi stage: river, banks, bamboo, timber logs, planks, the two houses, cargo and the level line. */
export function createRiverMaterials() {
  const standard = (color: number, roughness = 0.7, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, ...extra });
  return {
    water: standard(0x7f9a8a, 0.3, { transparent: true, opacity: 0.86 }),
    bank: standard(0xb89b6e, 0.95),
    grass: standard(0x7da25a, 0.9),
    bamboo: standard(0xd8c27a, 0.55),
    bambooTie: standard(0x7a5a32, 0.8),
    log: standard(0xa8743f, 0.8),
    peg: standard(0x4a2f1c, 0.7),
    plank: standard(0xb98a52, 0.75),
    beam: standard(0x7a5232, 0.7),
    wallUlu: standard(0xf2e2c0, 0.85),
    wallIlir: standard(0xdfeee6, 0.85),
    roofUlu: standard(0xb5482f, 0.6, { emissive: 0xf0a43a, emissiveIntensity: 0 }),
    roofIlir: standard(0x3f7f6f, 0.6, { emissive: 0xf0a43a, emissiveIntensity: 0 }),
    crate: standard(0xc98b4a, 0.7),
    sack: standard(0xe8dcc2, 0.95),
    float: standard(0xf2b134, 0.4),
    line: standard(0xe0a92e, 0.3, { emissive: 0xe0a92e, emissiveIntensity: 0.5 }),
    bridge: standard(0xc23b2b, 0.5),
    post: standard(0x5a3a22, 0.7),
    hit: new THREE.MeshBasicMaterial({ visible: false }),
  };
}

export type RiverMaterials = ReturnType<typeof createRiverMaterials>;

export const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  return mesh;
};

/** Size of each raft's deck, the deck's height above the waterline when empty, and how far one unit of load sinks it. */
export const RAFT = { width: 1.6, depth: 1.2, deck: 0.16, sink: 0.028 };

/** A raft house's little house: walls, a door, and a gable roof (the roof material lights up on hover). */
export function makeHouse(wall: THREE.Material, roof: THREE.Material, beam: THREE.Material) {
  const group = new THREE.Group();
  const width = 0.86;
  const depth = 0.5;
  const height = 0.42;
  const shape = new THREE.Shape([
    new THREE.Vector2(-depth / 2 - 0.06, 0),
    new THREE.Vector2(depth / 2 + 0.06, 0),
    new THREE.Vector2(0, 0.26),
  ]);
  const roofGeometry = new THREE.ExtrudeGeometry(shape, { depth: width + 0.12, bevelEnabled: false });
  const roofMesh = mesh(roofGeometry, roof, -(width + 0.12) / 2, height, 0);
  roofMesh.rotation.y = Math.PI / 2;
  return addAll(
    group,
    mesh(new THREE.BoxGeometry(width, height, depth), wall, 0, height / 2, 0),
    mesh(new THREE.BoxGeometry(0.16, 0.28, 0.02), beam, 0.18, 0.14, depth / 2 + 0.01),
    mesh(new THREE.BoxGeometry(0.16, 0.12, 0.02), beam, -0.2, 0.24, depth / 2 + 0.01),
    roofMesh
  );
}

/** A deck of planks laid across, at the deck height. */
export function makeDeck(materials: RiverMaterials) {
  const plankCount = 9;
  const step = RAFT.width / plankCount;
  const createPlank = (index: number) =>
    mesh(
      new THREE.BoxGeometry(step - 0.015, 0.03, RAFT.depth),
      materials.plank,
      -RAFT.width / 2 + step * (index + 0.5),
      RAFT.deck - 0.015,
      0
    );
  return addAll(new THREE.Group(), ...map(range(plankCount), createPlank));
}

/** A crate of pempek sitting on the deck (origin at its foot). */
export function makeCrate(materials: RiverMaterials) {
  const group = new THREE.Group();
  return addAll(
    group,
    mesh(new THREE.BoxGeometry(0.24, 0.15, 0.18), materials.crate, 0, 0.075, 0),
    mesh(new THREE.BoxGeometry(0.2, 0.05, 0.14), materials.sack, 0, 0.17, 0)
  );
}

/** A yellow jerrycan float, lashed at the raft's side on the water (origin at its centre). */
export function makeFloat(materials: RiverMaterials) {
  const group = new THREE.Group();
  return addAll(
    group,
    mesh(new THREE.BoxGeometry(0.14, 0.2, 0.22), materials.float, 0, 0, 0),
    mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.05, 10), materials.float, 0, 0.12, 0.06)
  );
}

/** Where the k-th crate stands on a deck (front half, three across, two deep) and the k-th float floats. */
export const crateSpot = (crateIndex: number) =>
  new THREE.Vector3(-0.45 + (crateIndex % 3) * 0.45, RAFT.deck, 0.24 + Math.floor(crateIndex / 3) * 0.24);
export const floatSpot = (floatIndex: number) =>
  new THREE.Vector3(
    (floatIndex % 2 === 0 ? -1 : 1) * (RAFT.width / 2 + 0.09),
    0.02,
    -0.38 + Math.floor(floatIndex / 2) * 0.38
  );
