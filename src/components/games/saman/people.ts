import * as THREE from "three";
import { makeBlock, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";

/**
 * The two elders of the performance: Aman Sabri, the pengangkat who calls
 * the formations (white baju, black peci, kneeling behind his board), and
 * Inen Fatimah, who weaves and counts the mats (kerawang skirt, headscarf,
 * a rolled mat in her arms).
 */

const SKIN = "#c99a74";

const mesh = (geometry: THREE.BufferGeometry, color: string, y: number, halftone = 0.3) => {
  const mesh = shadowed(new THREE.Mesh(geometry, makeRisoMaterial({ color, halftone })));
  mesh.position.y = y;
  return mesh;
};

export function makeAman(palette: GamePalette) {
  const { ink, paper } = palette;
  const group = new THREE.Group();
  const legs = makeBlock(0.56, 0.16, 0.46, { color: ink, halftone: 0.35 }, 0.06);
  const torso = mesh(new THREE.CapsuleGeometry(0.2, 0.3, 6, 12), paper, 0.52, 0.35);
  const head = mesh(new THREE.SphereGeometry(0.15, 16, 12), SKIN, 0.9, 0.2);
  const peci = mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.12, 16), ink, 1.0, 0.2);
  group.add(legs, torso, head, peci);
  return group;
}

export function makeInen(palette: GamePalette, rugColor: string) {
  const { soga, gold, nila, sage } = palette;
  const group = new THREE.Group();
  const skirt = mesh(new THREE.CylinderGeometry(0.16, 0.26, 0.5, 14), soga, 0.25, 0.45);
  const band = mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.06, 14), gold, 0.42, 0.2);
  const torso = mesh(new THREE.CapsuleGeometry(0.17, 0.24, 6, 12), nila, 0.68, 0.35);
  const head = mesh(new THREE.SphereGeometry(0.14, 16, 12), SKIN, 1.02, 0.2);
  const scarf = mesh(new THREE.SphereGeometry(0.17, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), sage, 1.04, 0.3);
  const roll = mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.7, 12), rugColor, 0.7, 0.45);
  roll.rotation.z = Math.PI / 2;
  roll.position.z = 0.2;
  group.add(skirt, band, torso, head, scarf, roll);
  return group;
}
