import * as THREE from "three";

/** Height of the part of the post that carries the notches in view, and how far the post runs below and above it. */
export const POST_HEIGHT = 3.2;
export const POST_FOOT = -0.6;
export const POST_TOP = POST_HEIGHT + 0.32;
export const FACE_WIDTH = 0.26;

export const WATER = 0x4f9fb0;
export const GLOW = 0x2a9d8f;
export const GOLD = 0xe2a93b;
export const INK = 0x2b2118;

const standard = (color: number, roughness = 0.75) => new THREE.MeshStandardMaterial({ color, roughness });

/** Materials of the gauge and the lake. */
export const gaugeMaterials = () => ({
  pole: standard(0x6b4a2e, 0.85),
  face: standard(0xf6efdf, 0.6),
  stripe: standard(0xc0473a, 0.6),
  plank: standard(0xb98a58, 0.8),
  darkPlank: standard(0x7a5534, 0.85),
  roof: standard(0x8c3b2a, 0.7),
  zinc: standard(0x9aa3a6, 0.45),
  bamboo: standard(0xd9b66a, 0.55),
  drum: standard(0x2f6fa8, 0.4),
  net: new THREE.MeshStandardMaterial({
    color: 0x29443f,
    roughness: 0.9,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  }),
  leaf: standard(0x4f8a3a, 0.7),
  flower: standard(0xb79ad8, 0.6),
  bed: standard(0x9c9a6a, 0.95),
  hill: standard(0x7fa36a, 0.95),
  farHill: standard(0xa9bf92, 0.95),
  water: new THREE.MeshStandardMaterial({
    color: WATER,
    roughness: 0.2,
    metalness: 0.05,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    side: THREE.DoubleSide,
  }),
  ring: new THREE.MeshStandardMaterial({ color: GLOW, emissive: GLOW, emissiveIntensity: 0.8, roughness: 0.3 }),
});

export type GaugeMaterials = ReturnType<typeof gaugeMaterials>;

export const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  return mesh;
};

/**
 * Nenek Hadija's gauge post: a square wooden pole driven into the lake bed, a cream face board in front where the
 * notches sit, and red bands every metre of the real post (drawn at its foot and crown here, out of the window).
 */
export function makePost(materials: GaugeMaterials) {
  const group = new THREE.Group();
  const length = POST_TOP - POST_FOOT;
  group.add(
    mesh(new THREE.BoxGeometry(0.2, length, 0.2), materials.pole, 0, POST_FOOT + length / 2, -0.06),
    mesh(new THREE.BoxGeometry(FACE_WIDTH, POST_HEIGHT + 0.36, 0.03), materials.face, 0, POST_HEIGHT / 2, 0.05),
    mesh(new THREE.BoxGeometry(FACE_WIDTH + 0.02, 0.06, 0.04), materials.stripe, 0, POST_HEIGHT + 0.21, 0.05),
    mesh(new THREE.BoxGeometry(0.26, 0.08, 0.26), materials.pole, 0, POST_TOP + 0.04, -0.06)
  );
  return group;
}

export interface NotchParts {
  readonly bar: THREE.Mesh;
  readonly material: THREE.MeshStandardMaterial;
  readonly hit: THREE.Mesh;
}

/** One notch on the face board: a dark bar (longer when it carries a label) and an invisible, generous hit box. */
export function makeNotch(y: number, isLong: boolean, spacing: number, key: number): NotchParts {
  const material = new THREE.MeshStandardMaterial({ color: INK, emissive: GLOW, emissiveIntensity: 0, roughness: 0.5 });
  const bar = mesh(new THREE.BoxGeometry(isLong ? 0.2 : 0.12, 0.028, 0.02), material, isLong ? -0.03 : -0.07, y, 0.075);
  const hitMaterial = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  const hit = mesh(
    new THREE.BoxGeometry(0.9, Math.max(0.05, Math.min(0.2, spacing * 0.9)), 0.2),
    hitMaterial,
    -0.25,
    y,
    0.1
  );
  hit.userData.key = key;
  return { bar, material, hit };
}

/** The glowing collar where the water line cuts the post. */
export const makeCollar = (materials: GaugeMaterials) => {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 8, 32), materials.ring);
  ring.rotation.x = Math.PI / 2;
  return ring;
};
