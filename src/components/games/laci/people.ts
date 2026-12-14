import * as THREE from "three";
import { makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";

/**
 * The people of the herb shop in Gang Pinggir: Engkong Liong, the old
 * herbalist (white collarless shirt, grey hair, round spectacles); Mei, his
 * granddaughter who keeps the ledger (blue blouse, hair in a bun, a ledger
 * under her arm); and Bu Darmi, the regular customer (kebaya and batik
 * sarong, a woven basket on her arm).
 */

const SKIN = "#c99a74";
const GREY = "#d9d6cf";
const HAIR = "#2a2420";

const part = (geo: THREE.BufferGeometry, color: string, y: number, halftone = 0.3) => {
  const m = shadowed(new THREE.Mesh(geo, makeRisoMaterial({ color, halftone })));
  m.position.y = y;
  return m;
};

export function makeEngkong(palette: GamePalette) {
  const group = new THREE.Group();
  const legs = part(new THREE.CylinderGeometry(0.13, 0.16, 0.46, 12), palette.ink, 0.23, 0.4);
  const torso = part(new THREE.CapsuleGeometry(0.17, 0.24, 6, 12), palette.paper, 0.66, 0.35);
  const head = part(new THREE.SphereGeometry(0.14, 16, 12), SKIN, 1.02, 0.2);
  const hair = part(new THREE.SphereGeometry(0.145, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.4), GREY, 1.04, 0.2);
  const glasses = part(new THREE.TorusGeometry(0.1, 0.012, 6, 20), palette.gold, 1.03, 0.1);
  glasses.position.z = 0.12;
  group.add(legs, torso, head, hair, glasses);
  return group;
}

export function makeMei(palette: GamePalette) {
  const group = new THREE.Group();
  const skirt = part(new THREE.CylinderGeometry(0.11, 0.17, 0.44, 12), palette.ink, 0.22, 0.4);
  const torso = part(new THREE.CapsuleGeometry(0.14, 0.2, 6, 12), palette.nila, 0.6, 0.35);
  const head = part(new THREE.SphereGeometry(0.13, 16, 12), SKIN, 0.92, 0.2);
  const bun = part(new THREE.SphereGeometry(0.075, 12, 10), HAIR, 1.02, 0.2);
  bun.position.z = -0.08;
  const book = part(new THREE.BoxGeometry(0.22, 0.28, 0.05), palette.soga, 0.6, 0.3);
  book.position.set(0.17, 0.6, 0.05);
  group.add(skirt, torso, head, bun, book);
  return group;
}

export function makeDarmi(palette: GamePalette) {
  const group = new THREE.Group();
  const sarong = part(new THREE.CylinderGeometry(0.13, 0.18, 0.48, 12), palette.gold, 0.24, 0.5);
  const kebaya = part(new THREE.CapsuleGeometry(0.16, 0.22, 6, 12), palette.clay, 0.64, 0.35);
  const head = part(new THREE.SphereGeometry(0.14, 16, 12), SKIN, 0.98, 0.2);
  const bun = part(new THREE.SphereGeometry(0.08, 12, 10), HAIR, 1.04, 0.2);
  bun.position.z = -0.1;
  const basket = part(new THREE.CylinderGeometry(0.14, 0.1, 0.16, 12), "#b98a4e", 0.5, 0.5);
  basket.position.x = -0.26;
  group.add(sarong, kebaya, head, bun, basket);
  return group;
}
