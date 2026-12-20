import * as THREE from "three";
import { makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";

/**
 * The people of the race on the Kuantan river: Atuk Umar, the jalur elder
 * (cream baju kurung, black kopiah, a walking stick); Sari, the drummer who
 * calls the seats (nila blouse, red headscarf, a big drum beside her); Ujang,
 * the tukang onjai who dances on the bow (gold shirt, red headband); and the
 * rowers, one shirt colour per clan, each with a paddle.
 */

const SKIN = "#c99a74";
const HAIR = "#2a2420";
const WOOD = "#7a4a2a";

const part = (geometry: THREE.BufferGeometry, color: string, y: number, halftone = 0.3) => {
  const mesh = shadowed(new THREE.Mesh(geometry, makeRisoMaterial({ color, halftone })));
  mesh.position.y = y;
  return mesh;
};

/** Shirt colour of a clan (the clan number is always written too, so colour is never the only cue). */
export const clanColor = (palette: GamePalette, clanNumber: number) =>
  [palette.soga, palette.nila, palette.gold, palette.sage, palette.clay, palette.inkSoft][clanNumber % 6] ??
  palette.ink;

export function makeUmar(palette: GamePalette) {
  const { ink, paper } = palette;
  const group = new THREE.Group();
  const legs = part(new THREE.CylinderGeometry(0.13, 0.17, 0.48, 12), ink, 0.24, 0.4);
  const torso = part(new THREE.CapsuleGeometry(0.17, 0.26, 6, 12), paper, 0.68, 0.35);
  const head = part(new THREE.SphereGeometry(0.14, 16, 12), SKIN, 1.04, 0.2);
  const kopiah = part(new THREE.CylinderGeometry(0.12, 0.13, 0.1, 14), ink, 1.16, 0.2);
  const stick = part(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6), WOOD, 0.45, 0.3);
  stick.position.x = 0.26;
  group.add(legs, torso, head, kopiah, stick);
  return group;
}

export function makeSari(palette: GamePalette) {
  const { ink, nila, soga, clay, paper } = palette;
  const group = new THREE.Group();
  const skirt = part(new THREE.CylinderGeometry(0.12, 0.18, 0.46, 12), ink, 0.23, 0.4);
  const torso = part(new THREE.CapsuleGeometry(0.15, 0.22, 6, 12), nila, 0.62, 0.35);
  const head = part(new THREE.SphereGeometry(0.13, 16, 12), SKIN, 0.96, 0.2);
  const scarf = part(new THREE.SphereGeometry(0.145, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), soga, 0.98, 0.3);
  const drum = part(new THREE.CylinderGeometry(0.2, 0.2, 0.42, 16), clay, 0.21, 0.45);
  drum.position.set(-0.38, 0.21, 0.08);
  const skin = part(new THREE.CylinderGeometry(0.19, 0.19, 0.02, 16), paper, 0.43, 0.2);
  skin.position.set(-0.38, 0.43, 0.08);
  group.add(skirt, torso, head, scarf, drum, skin);
  return group;
}

export function makeUjang(palette: GamePalette) {
  const { ink, gold, soga } = palette;
  const group = new THREE.Group();
  const legs = part(new THREE.CylinderGeometry(0.08, 0.1, 0.34, 10), ink, 0.17, 0.4);
  const torso = part(new THREE.CapsuleGeometry(0.11, 0.16, 6, 10), gold, 0.46, 0.35);
  const head = part(new THREE.SphereGeometry(0.1, 14, 10), SKIN, 0.72, 0.2);
  const band = part(new THREE.TorusGeometry(0.1, 0.02, 6, 16), soga, 0.76, 0.2);
  band.rotation.x = Math.PI / 2;
  const arms = part(new THREE.BoxGeometry(0.62, 0.05, 0.05), gold, 0.52, 0.3);
  group.add(legs, torso, head, band, arms);
  return { group, arms };
}

/** A seated rower with a paddle; `stroke(phase)` swings the paddle. */
export function makeRower(color: string) {
  const group = new THREE.Group();
  const torso = part(new THREE.CapsuleGeometry(0.12, 0.16, 5, 10), color, 0.34, 0.35);
  const head = part(new THREE.SphereGeometry(0.1, 12, 10), SKIN, 0.62, 0.2);
  const paddle = new THREE.Group();
  const shaft = part(new THREE.CylinderGeometry(0.018, 0.018, 0.8, 6), WOOD, -0.1, 0.3);
  const blade = part(new THREE.BoxGeometry(0.1, 0.26, 0.03), WOOD, -0.5, 0.3);
  paddle.add(shaft, blade);
  paddle.position.set(0, 0.42, 0.46);
  group.add(torso, head, paddle);
  const tint = (newColor: string) => torso.material.color.set(newColor);
  const stroke = (phase: number) => {
    paddle.rotation.z = Math.sin(phase) * 0.6;
    torso.rotation.z = Math.sin(phase) * 0.1;
  };
  return { group, tint, stroke };
}

/** A rower waiting on the bank (small, standing). */
export function makeWaiting(color: string) {
  const group = new THREE.Group();
  const torso = part(new THREE.CapsuleGeometry(0.09, 0.14, 5, 10), color, 0.26, 0.35);
  const head = part(new THREE.SphereGeometry(0.08, 12, 10), SKIN, 0.5, 0.2);
  const hair = part(new THREE.SphereGeometry(0.082, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), HAIR, 0.51, 0.2);
  group.add(torso, head, hair);
  return group;
}
