import * as THREE from "three";
import { makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";

/**
 * The family of the feast, standing: Inaq Sinah (black lambung blouse,
 * songket sarong, kerudung, a stack of kobokan on her hip), Amaq Jamil
 * (sapuk head cloth, dark jacket, a bundle of counting sticks in his hand)
 * and Baiq Nur, their daughter (blue kerudung, a small notebook).
 */

const SKIN = "#b98563";
const LAMBUNG = "#26252b";

const part = (geometry: THREE.BufferGeometry, color: string, y: number, halftone = 0.3) => {
  const mesh = new THREE.Mesh(geometry, makeRisoMaterial({ color, halftone }));
  mesh.position.y = y;
  return mesh;
};

function body(sarong: string, top: string, scale: number) {
  const group = new THREE.Group();
  const skirt = part(new THREE.CylinderGeometry(0.13, 0.18, 0.5, 12), sarong, 0.25, 0.5);
  const torso = part(new THREE.CapsuleGeometry(0.15, 0.24, 6, 12), top, 0.68, 0.35);
  const head = part(new THREE.SphereGeometry(0.14, 16, 12), SKIN, 1.02, 0.2);
  group.add(skirt, torso, head);
  group.scale.setScalar(scale);
  return group;
}

export function makeSinah(palette: GamePalette) {
  const { gold, soga } = palette;
  const group = body(gold, LAMBUNG, 1);
  const scarf = part(new THREE.SphereGeometry(0.155, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), soga, 1.03, 0.3);
  const bowls = part(new THREE.CylinderGeometry(0.13, 0.1, 0.22, 12), "#a4552f", 0.62, 0.4);
  bowls.position.x = 0.24;
  group.add(scarf, bowls);
  return shadowed(group);
}

export function makeJamil(palette: GamePalette) {
  const { nila, soga, gold } = palette;
  const group = body(nila, LAMBUNG, 1.05);
  const sapuk = part(new THREE.CylinderGeometry(0.15, 0.145, 0.08, 14), soga, 1.12, 0.4);
  const peak = part(new THREE.ConeGeometry(0.04, 0.1, 6), gold, 1.18, 0.3);
  peak.position.z = 0.12;
  const sticks = new THREE.Group();
  const addCountingStick = (x: number) => {
    const mesh = part(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 4), "#e6d3a3", 0, 0.1);
    mesh.position.x = x;
    sticks.add(mesh);
  };
  [-0.03, 0, 0.03].forEach(addCountingStick);
  sticks.position.set(-0.24, 0.66, 0.08);
  group.add(sapuk, peak, sticks);
  return { group: shadowed(group), sticks };
}

export function makeNur(palette: GamePalette) {
  const { clay, paper, nila, gold } = palette;
  const group = body(clay, paper, 0.86);
  const scarf = part(new THREE.SphereGeometry(0.155, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.64), nila, 1.03, 0.3);
  const book = part(new THREE.BoxGeometry(0.2, 0.26, 0.04), gold, 0.66, 0.3);
  book.position.set(0.18, 0.66, 0.06);
  group.add(scarf, book);
  return shadowed(group);
}
