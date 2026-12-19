import * as THREE from "three";

/** Height of the part of the post that carries the notches in view, and how far the post runs below and above it. */
export const POST_H = 3.2;
export const POST_FOOT = -0.6;
export const POST_TOP = POST_H + 0.32;
export const FACE_W = 0.26;

export const WATER = 0x4f9fb0;
export const GLOW = 0x2a9d8f;
export const GOLD = 0xe2a93b;
export const INK = 0x2b2118;

const std = (color: number, roughness = 0.75) => new THREE.MeshStandardMaterial({ color, roughness });

/** Materials of the gauge and the lake. */
export const gaugeMats = () => ({
  pole: std(0x6b4a2e, 0.85),
  face: std(0xf6efdf, 0.6),
  stripe: std(0xc0473a, 0.6),
  plank: std(0xb98a58, 0.8),
  darkPlank: std(0x7a5534, 0.85),
  roof: std(0x8c3b2a, 0.7),
  zinc: std(0x9aa3a6, 0.45),
  bamboo: std(0xd9b66a, 0.55),
  drum: std(0x2f6fa8, 0.4),
  net: new THREE.MeshStandardMaterial({ color: 0x29443f, roughness: 0.9, transparent: true, opacity: 0.45, depthWrite: false }),
  leaf: std(0x4f8a3a, 0.7),
  flower: std(0xb79ad8, 0.6),
  bed: std(0x9c9a6a, 0.95),
  hill: std(0x7fa36a, 0.95),
  farHill: std(0xa9bf92, 0.95),
  water: new THREE.MeshStandardMaterial({ color: WATER, roughness: 0.2, metalness: 0.05, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }),
  ring: new THREE.MeshStandardMaterial({ color: GLOW, emissive: GLOW, emissiveIntensity: 0.8, roughness: 0.3 }),
});

export type GaugeMats = ReturnType<typeof gaugeMats>;

export const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
};

/**
 * Nenek Hadija's gauge post: a square wooden pole driven into the lake bed, a cream face board in front where the
 * notches sit, and red bands every metre of the real post (drawn at its foot and crown here, out of the window).
 */
export function makePost(m: GaugeMats) {
  const g = new THREE.Group();
  const len = POST_TOP - POST_FOOT;
  g.add(
    mesh(new THREE.BoxGeometry(0.2, len, 0.2), m.pole, 0, POST_FOOT + len / 2, -0.06),
    mesh(new THREE.BoxGeometry(FACE_W, POST_H + 0.36, 0.03), m.face, 0, POST_H / 2, 0.05),
    mesh(new THREE.BoxGeometry(FACE_W + 0.02, 0.06, 0.04), m.stripe, 0, POST_H + 0.21, 0.05),
    mesh(new THREE.BoxGeometry(0.26, 0.08, 0.26), m.pole, 0, POST_TOP + 0.04, -0.06)
  );
  return g;
}

export interface NotchParts {
  readonly bar: THREE.Mesh;
  readonly mat: THREE.MeshStandardMaterial;
  readonly hit: THREE.Mesh;
}

/** One notch on the face board: a dark bar (longer when it carries a label) and an invisible, generous hit box. */
export function makeNotch(y: number, isLong: boolean, spacing: number, key: number): NotchParts {
  const mat = new THREE.MeshStandardMaterial({ color: INK, emissive: GLOW, emissiveIntensity: 0, roughness: 0.5 });
  const bar = mesh(new THREE.BoxGeometry(isLong ? 0.2 : 0.12, 0.028, 0.02), mat, isLong ? -0.03 : -0.07, y, 0.075);
  const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  const hit = mesh(new THREE.BoxGeometry(0.9, Math.max(0.05, Math.min(0.2, spacing * 0.9)), 0.2), hitMat, -0.25, y, 0.1);
  hit.userData.key = key;
  return { bar, mat, hit };
}

/** The glowing collar where the water line cuts the post. */
export const makeCollar = (m: GaugeMats) => {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 8, 32), m.ring);
  ring.rotation.x = Math.PI / 2;
  return ring;
};
