import * as THREE from "three";
import { addAll } from "@/lib/three-add";
import { FIGURE_H } from "./fld-beach-layout";

const std = (color: number, roughness = 0.75) => new THREE.MeshStandardMaterial({ color, roughness });
const SKIN = 0x8a5a3a;

const at = (m: THREE.Mesh, x: number, y: number, z: number) => {
  m.position.set(x, y, z);
  return m;
};

/** A standing figure facing +z, `FIGURE_H` tall: a sarong of Mandar silk (lipa' sa'be), a shirt, head and arms. */
function standing(sarong: number, shirt: number) {
  const g = new THREE.Group();
  const s = FIGURE_H / 1.2;
  addAll(
    g,
    at(new THREE.Mesh(new THREE.CylinderGeometry(0.11 * s, 0.15 * s, 0.55 * s, 14), std(sarong)), 0, 0.275 * s, 0),
    at(new THREE.Mesh(new THREE.CapsuleGeometry(0.11 * s, 0.26 * s, 4, 10), std(shirt)), 0, 0.72 * s, 0),
    at(new THREE.Mesh(new THREE.SphereGeometry(0.095 * s, 14, 10), std(SKIN)), 0, 1.04 * s, 0)
  );
  return { g, s };
}

/** Indah, the inspector: a green veil, a checked silk sarong, the checklist board held before her. */
export function makeIndah() {
  const { g, s } = standing(0x9b2d4a, 0xf1e3c4);
  const veil = new THREE.Mesh(new THREE.SphereGeometry(0.11 * s, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), std(0x2f6b4a));
  const board = at(new THREE.Mesh(new THREE.BoxGeometry(0.2 * s, 0.26 * s, 0.02 * s), std(0x7a5232, 0.6)), 0.02, 0.72 * s, 0.16 * s);
  board.rotation.x = -0.5;
  const paper = at(new THREE.Mesh(new THREE.PlaneGeometry(0.16 * s, 0.2 * s), std(0xfbf6e8, 0.9)), 0.02, 0.725 * s, 0.175 * s);
  paper.rotation.x = -0.5;
  return addAll(g, at(veil, 0, 1.04 * s, -0.005), board, paper);
}

/** Haruna, the race official: a black songkok, a white shirt, a dark sarong, a red-and-white pennant in hand. */
export function makeHaruna() {
  const { g, s } = standing(0x2f3d6b, 0xf6f2e8);
  const songkok = at(new THREE.Mesh(new THREE.CylinderGeometry(0.085 * s, 0.095 * s, 0.08 * s, 14), std(0x1d1d22, 0.5)), 0, 1.13 * s, 0);
  const stick = at(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.5 * s, 6), std(0x5e4a36)), -0.17 * s, 0.85 * s, 0.08);
  const red = at(new THREE.Mesh(new THREE.PlaneGeometry(0.16 * s, 0.05 * s), new THREE.MeshStandardMaterial({ color: 0xc8392b, side: THREE.DoubleSide })), -0.09 * s, 1.07 * s, 0.08);
  const white = at(new THREE.Mesh(new THREE.PlaneGeometry(0.16 * s, 0.05 * s), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide })), -0.09 * s, 1.02 * s, 0.08);
  return addAll(g, songkok, stick, red, white);
}
