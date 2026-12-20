import * as THREE from "three";
import { map } from "lodash-es";
import { makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";

type Index = 0 | 1 | 2;

/**
 * The people of the kampung near Setu Babakan: Babe Sanip, the elder (white
 * baju koko, a checked sarong over his shoulder, black peci, a walking
 * stick); Mpok Romlah, who collects the guest lists (kebaya encim, batik
 * kain, headscarf, a stack of lists in her hands); Bang Jali, the jawara
 * who loves riddles (black pangsi, red sash, golok at his hip, ikat
 * kepala). And an ondel-ondel pair, the giant Betawi puppets that lead a
 * procession.
 */

const SKIN = "#c99a74";
const BLACK = "#24221f";

const part = (geometry: THREE.BufferGeometry, color: string, y: number, halftone = 0.3) => {
  const mesh = shadowed(new THREE.Mesh(geometry, makeRisoMaterial({ color, halftone })));
  mesh.position.y = y;
  return mesh;
};

export function makeBabe(palette: GamePalette) {
  const { paper, soga } = palette;
  const group = new THREE.Group();
  const kain = part(new THREE.CylinderGeometry(0.13, 0.17, 0.46, 12), "#5d6b4c", 0.23, 0.5);
  const koko = part(new THREE.CapsuleGeometry(0.16, 0.22, 6, 12), paper, 0.63, 0.35);
  const sash = part(new THREE.BoxGeometry(0.08, 0.36, 0.3), soga, 0.66, 0.4);
  sash.position.x = 0.1;
  sash.rotation.z = 0.5;
  const head = part(new THREE.SphereGeometry(0.135, 16, 12), SKIN, 0.96, 0.2);
  const peci = part(new THREE.CylinderGeometry(0.11, 0.12, 0.1, 14), BLACK, 1.08, 0.2);
  const stick = part(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 6), "#7a5230", 0.45, 0.1);
  stick.position.x = -0.24;
  group.add(kain, koko, sash, head, peci, stick);
  return group;
}

export function makeRomlah(palette: GamePalette) {
  const { sage, paper, soga } = palette;
  const group = new THREE.Group();
  const kain = part(new THREE.ConeGeometry(0.2, 0.56, 14), "#9b6a3c", 0.28, 0.5);
  const kebaya = part(new THREE.CapsuleGeometry(0.15, 0.2, 6, 12), "#f3d7d7", 0.64, 0.3);
  const head = part(new THREE.SphereGeometry(0.13, 16, 12), SKIN, 0.95, 0.2);
  const scarf = part(new THREE.SphereGeometry(0.15, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), sage, 0.97, 0.3);
  const lists = part(new THREE.BoxGeometry(0.2, 0.08, 0.15), paper, 0.62, 0.1);
  lists.position.z = 0.2;
  const ribbon = part(new THREE.BoxGeometry(0.21, 0.02, 0.04), soga, 0.67, 0.1);
  ribbon.position.z = 0.2;
  group.add(kain, kebaya, head, scarf, lists, ribbon);
  return group;
}

export function makeJali(palette: GamePalette) {
  const { soga } = palette;
  const group = new THREE.Group();
  const legs = part(new THREE.CylinderGeometry(0.13, 0.16, 0.46, 12), BLACK, 0.23, 0.3);
  const pangsi = part(new THREE.CapsuleGeometry(0.17, 0.22, 6, 12), BLACK, 0.64, 0.3);
  const sash = part(new THREE.CylinderGeometry(0.19, 0.19, 0.07, 14), soga, 0.48, 0.3);
  const head = part(new THREE.SphereGeometry(0.135, 16, 12), SKIN, 0.98, 0.2);
  const ikat = part(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 14), soga, 1.04, 0.3);
  const golok = part(new THREE.BoxGeometry(0.04, 0.3, 0.07), "#cfc8b8", 0.42, 0.1);
  golok.position.set(0.21, 0.42, 0.04);
  golok.rotation.z = 0.3;
  group.add(legs, pangsi, sash, head, ikat, golok);
  return group;
}

/** An ondel-ondel: a tall woven body in a bright cloth, a big painted face and a crown of kembang kelapa. */
export function makeOndel(face: string, cloth: string, palette: GamePalette) {
  const { gold, soga } = palette;
  const group = new THREE.Group();
  const body = part(new THREE.ConeGeometry(0.42, 1.5, 16), cloth, 0.75, 0.45);
  const shawl = part(new THREE.CylinderGeometry(0.26, 0.36, 0.22, 16), gold, 1.38, 0.4);
  const head = part(new THREE.SphereGeometry(0.3, 16, 12), face, 1.72, 0.25);
  const createMesh = (x: number, index: Index) => {
    const mesh = part(new THREE.ConeGeometry(0.07, 0.42, 8), index === 1 ? soga : gold, 2.12, 0.3);
    mesh.position.x = x;
    mesh.rotation.z = -x * 1.6;
    return mesh;
  };
  const crown = map([-0.14, 0, 0.14], createMesh);
  group.add(body, shawl, head, ...crown);
  return group;
}
