import * as THREE from "three";
import { makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";

/**
 * The people of the kolintang studio in Tomohon: Oma Tine, the teacher
 * (white kebaya, batik sarong, grey bun, a pair of mallets in hand); Rio,
 * the young player (blue shirt, his fat songbook under his arm); and Nona
 * Grace, his sister (red dress, long hair, a small mallet of her own).
 */

const SKIN = "#c99a74";
const GREY = "#d9d6cf";
const HAIR = "#2a2420";

const part = (geometry: THREE.BufferGeometry, color: string, y: number, halftone = 0.3) => {
  const mesh = shadowed(new THREE.Mesh(geometry, makeRisoMaterial({ color, halftone })));
  mesh.position.y = y;
  return mesh;
};

/** A kolintang mallet: a thin stick with a wrapped head. */
function mallet(palette: GamePalette, x: number, tilt: number) {
  const { gold, soga } = palette;
  const group = new THREE.Group();
  const stick = part(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 6), gold, 0.18, 0.1);
  const head = part(new THREE.SphereGeometry(0.04, 10, 8), soga, 0.37, 0.2);
  group.add(stick, head);
  group.position.set(x, 0.42, 0.14);
  group.rotation.x = tilt;
  return group;
}

export function makeOma(palette: GamePalette) {
  const { gold, paper } = palette;
  const group = new THREE.Group();
  const sarong = part(new THREE.CylinderGeometry(0.13, 0.19, 0.48, 12), gold, 0.24, 0.5);
  const kebaya = part(new THREE.CapsuleGeometry(0.17, 0.22, 6, 12), paper, 0.64, 0.35);
  const head = part(new THREE.SphereGeometry(0.14, 16, 12), SKIN, 0.98, 0.2);
  const bun = part(new THREE.SphereGeometry(0.08, 12, 10), GREY, 1.05, 0.2);
  bun.position.z = -0.1;
  group.add(sarong, kebaya, head, bun, mallet(palette, -0.2, 0.6), mallet(palette, 0.2, 0.6));
  return group;
}

export function makeRio(palette: GamePalette) {
  const { ink, nila, soga, paper } = palette;
  const group = new THREE.Group();
  const shorts = part(new THREE.CylinderGeometry(0.12, 0.15, 0.42, 12), ink, 0.21, 0.4);
  const shirt = part(new THREE.CapsuleGeometry(0.15, 0.22, 6, 12), nila, 0.62, 0.35);
  const head = part(new THREE.SphereGeometry(0.135, 16, 12), SKIN, 0.95, 0.2);
  const hair = part(new THREE.SphereGeometry(0.14, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), HAIR, 0.98, 0.2);
  const book = part(new THREE.BoxGeometry(0.26, 0.32, 0.12), soga, 0.62, 0.3);
  book.position.set(0.22, 0.62, 0.04);
  const pages = part(new THREE.BoxGeometry(0.24, 0.3, 0.1), paper, 0.62, 0.1);
  pages.position.set(0.235, 0.62, 0.04);
  group.add(shorts, shirt, head, hair, book, pages);
  return group;
}

export function makeGrace(palette: GamePalette) {
  const { soga } = palette;
  const group = new THREE.Group();
  const dress = part(new THREE.ConeGeometry(0.2, 0.62, 14), soga, 0.31, 0.4);
  const top = part(new THREE.CapsuleGeometry(0.13, 0.16, 6, 12), soga, 0.66, 0.35);
  const head = part(new THREE.SphereGeometry(0.13, 16, 12), SKIN, 0.96, 0.2);
  const hair = part(new THREE.CylinderGeometry(0.13, 0.11, 0.3, 12), HAIR, 0.9, 0.2);
  hair.position.z = -0.04;
  group.add(dress, top, head, hair, mallet(palette, 0.18, 0.3));
  return group;
}
