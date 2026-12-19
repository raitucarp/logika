import * as THREE from "three";
import { makeBlock, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";

/**
 * The household of the scribe: Puang Sitti, the old scribe who keeps the
 * tables (silk sarung, white hair in a bun, kneeling behind her desk);
 * Baso, her grandson, who writes the reverse entries (songkok recca on his
 * head, a stylus in hand); and Daeng Mappe, the pinisi captain who brings
 * the letters (passapu headcloth, a rolled letter under his arm).
 */

const SKIN = "#c99a74";
const HAIR = "#ece6da";
const SONGKOK = "#d8bf7c";

const part = (geometry: THREE.BufferGeometry, color: string, y: number, halftone = 0.3) => {
  const mesh = shadowed(new THREE.Mesh(geometry, makeRisoMaterial({ color, halftone })));
  mesh.position.y = y;
  return mesh;
};

export function makeSitti(palette: GamePalette) {
  const { soga, nila } = palette;
  const group = new THREE.Group();
  const lap = makeBlock(0.58, 0.18, 0.48, { color: soga, halftone: 0.45 }, 0.06);
  const torso = part(new THREE.CapsuleGeometry(0.19, 0.28, 6, 12), nila, 0.52, 0.35);
  const head = part(new THREE.SphereGeometry(0.15, 16, 12), SKIN, 0.9, 0.2);
  const bun = part(new THREE.SphereGeometry(0.09, 12, 10), HAIR, 0.98, 0.2);
  bun.position.z = -0.1;
  const hair = part(new THREE.SphereGeometry(0.155, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), HAIR, 0.92, 0.2);
  group.add(lap, torso, head, hair, bun);
  return group;
}

export function makeBaso(palette: GamePalette) {
  const group = new THREE.Group();
  const legs = part(new THREE.CylinderGeometry(0.12, 0.15, 0.42, 12), palette.ink, 0.21, 0.4);
  const torso = part(new THREE.CapsuleGeometry(0.15, 0.2, 6, 12), palette.paper, 0.6, 0.35);
  const head = part(new THREE.SphereGeometry(0.13, 16, 12), SKIN, 0.92, 0.2);
  const songkok = part(new THREE.CylinderGeometry(0.12, 0.135, 0.12, 16), SONGKOK, 1.02, 0.5);
  const stylus = part(new THREE.CylinderGeometry(0.015, 0.015, 0.3, 6), palette.ink, 0.62, 0.2);
  stylus.position.set(0.18, 0.62, 0.08);
  stylus.rotation.z = 0.5;
  group.add(legs, torso, head, songkok, stylus);
  return group;
}

export function makeMappe(palette: GamePalette) {
  const { soga, paperDeep, nila, paper } = palette;
  const group = new THREE.Group();
  const legs = part(new THREE.CylinderGeometry(0.14, 0.18, 0.5, 12), palette.ink, 0.25, 0.4);
  const sarung = part(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 14), soga, 0.48, 0.45);
  const torso = part(new THREE.CapsuleGeometry(0.19, 0.28, 6, 12), paperDeep, 0.78, 0.35);
  const head = part(new THREE.SphereGeometry(0.15, 16, 12), SKIN, 1.16, 0.2);
  const passapu = part(new THREE.ConeGeometry(0.17, 0.16, 4), nila, 1.3, 0.3);
  passapu.rotation.y = Math.PI / 4;
  const letter = part(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 10), paper, 0.8, 0.2);
  letter.position.set(0.24, 0.8, 0.04);
  letter.rotation.x = Math.PI / 2;
  group.add(legs, sarung, torso, head, passapu, letter);
  return group;
}
