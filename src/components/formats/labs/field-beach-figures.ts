import * as THREE from "three";
import { addAll } from "@/lib/three-add";
import { FIGURE_HEIGHT } from "./field-beach-layout";

const standard = (color: number, roughness = 0.75) => new THREE.MeshStandardMaterial({ color, roughness });
const SKIN = 0x8a5a3a;

const at = (mesh: THREE.Mesh, x: number, y: number, z: number) => {
  mesh.position.set(x, y, z);
  return mesh;
};

/** A standing figure facing +z, `FIGURE_H` tall: a sarong of Mandar silk (lipa' sa'be), a shirt, head and arms. */
function standing(sarong: number, shirt: number) {
  const group = new THREE.Group();
  const scale = FIGURE_HEIGHT / 1.2;
  addAll(
    group,
    at(
      new THREE.Mesh(new THREE.CylinderGeometry(0.11 * scale, 0.15 * scale, 0.55 * scale, 14), standard(sarong)),
      0,
      0.275 * scale,
      0
    ),
    at(
      new THREE.Mesh(new THREE.CapsuleGeometry(0.11 * scale, 0.26 * scale, 4, 10), standard(shirt)),
      0,
      0.72 * scale,
      0
    ),
    at(new THREE.Mesh(new THREE.SphereGeometry(0.095 * scale, 14, 10), standard(SKIN)), 0, 1.04 * scale, 0)
  );
  return { group, scale };
}

/** Indah, the inspector: a green veil, a checked silk sarong, the checklist board held before her. */
export function makeIndah() {
  const { group, scale } = standing(0x9b2d4a, 0xf1e3c4);
  const veil = new THREE.Mesh(
    new THREE.SphereGeometry(0.11 * scale, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62),
    standard(0x2f6b4a)
  );
  const board = at(
    new THREE.Mesh(new THREE.BoxGeometry(0.2 * scale, 0.26 * scale, 0.02 * scale), standard(0x7a5232, 0.6)),
    0.02,
    0.72 * scale,
    0.16 * scale
  );
  board.rotation.x = -0.5;
  const paper = at(
    new THREE.Mesh(new THREE.PlaneGeometry(0.16 * scale, 0.2 * scale), standard(0xfbf6e8, 0.9)),
    0.02,
    0.725 * scale,
    0.175 * scale
  );
  paper.rotation.x = -0.5;
  return addAll(group, at(veil, 0, 1.04 * scale, -0.005), board, paper);
}

/** Haruna, the race official: a black songkok, a white shirt, a dark sarong, a red-and-white pennant in hand. */
export function makeHaruna() {
  const { group, scale } = standing(0x2f3d6b, 0xf6f2e8);
  const songkok = at(
    new THREE.Mesh(new THREE.CylinderGeometry(0.085 * scale, 0.095 * scale, 0.08 * scale, 14), standard(0x1d1d22, 0.5)),
    0,
    1.13 * scale,
    0
  );
  const stick = at(
    new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.5 * scale, 6), standard(0x5e4a36)),
    -0.17 * scale,
    0.85 * scale,
    0.08
  );
  const red = at(
    new THREE.Mesh(
      new THREE.PlaneGeometry(0.16 * scale, 0.05 * scale),
      new THREE.MeshStandardMaterial({ color: 0xc8392b, side: THREE.DoubleSide })
    ),
    -0.09 * scale,
    1.07 * scale,
    0.08
  );
  const white = at(
    new THREE.Mesh(
      new THREE.PlaneGeometry(0.16 * scale, 0.05 * scale),
      new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    ),
    -0.09 * scale,
    1.02 * scale,
    0.08
  );
  return addAll(group, songkok, stick, red, white);
}
