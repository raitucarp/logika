import * as THREE from "three";
import { makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";

/**
 * The people of the cannon row on the Kapuas: Wak Dolah, the cannon elder
 * (white baju koko, checked sarong, black peci, grey beard); Iman, the boy
 * who keeps the firing sheet and walks the row with a long bamboo igniter
 * whose tip burns; and Kak Ros on the far bank, in a headscarf, with the
 * notebook where she records every pattern.
 */

const SKIN = "#b98563";
const GREY = "#d9d6cf";

const part = (geo: THREE.BufferGeometry, color: string, y: number, halftone = 0.3) => {
  const m = shadowed(new THREE.Mesh(geo, makeRisoMaterial({ color, halftone })));
  m.position.y = y;
  return m;
};

export function makeDolah(palette: GamePalette) {
  const group = new THREE.Group();
  const sarong = part(new THREE.CylinderGeometry(0.14, 0.19, 0.5, 12), palette.nila, 0.25, 0.5);
  const shirt = part(new THREE.CapsuleGeometry(0.18, 0.24, 6, 12), palette.paper, 0.68, 0.35);
  const head = part(new THREE.SphereGeometry(0.14, 16, 12), SKIN, 1.04, 0.2);
  const peci = part(new THREE.CylinderGeometry(0.13, 0.14, 0.11, 16), palette.ink, 1.17, 0.2);
  const beard = part(new THREE.ConeGeometry(0.08, 0.14, 10), GREY, 0.92, 0.2);
  beard.position.z = 0.09;
  beard.rotation.x = Math.PI;
  group.add(sarong, shirt, head, peci, beard);
  return group;
}

export function makeIman(palette: GamePalette) {
  const group = new THREE.Group();
  const shorts = part(new THREE.CylinderGeometry(0.11, 0.14, 0.36, 12), palette.ink, 0.18, 0.4);
  const shirt = part(new THREE.CapsuleGeometry(0.14, 0.18, 6, 12), palette.soga, 0.52, 0.35);
  const head = part(new THREE.SphereGeometry(0.13, 16, 12), SKIN, 0.84, 0.2);
  const peci = part(new THREE.CylinderGeometry(0.115, 0.125, 0.09, 16), palette.ink, 0.95, 0.2);
  const pole = part(new THREE.CylinderGeometry(0.018, 0.022, 1.1, 6), "#c9a86a", 0, 0.3);
  pole.rotation.x = -0.9;
  pole.position.set(0.2, 0.75, -0.35);
  const flame = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 10, 8),
    makeRisoMaterial({ color: palette.gold, emissive: "#ff9a2a", emissiveIntensity: 1.2, halftone: 0 })
  );
  flame.position.set(0.2, 1.08, -0.79);
  group.add(shorts, shirt, head, peci, pole, flame);
  return { group, flame };
}

export function makeRos(palette: GamePalette) {
  const group = new THREE.Group();
  const skirt = part(new THREE.CylinderGeometry(0.12, 0.18, 0.48, 12), palette.clay, 0.24, 0.5);
  const blouse = part(new THREE.CapsuleGeometry(0.15, 0.2, 6, 12), palette.sage, 0.64, 0.35);
  const head = part(new THREE.SphereGeometry(0.13, 16, 12), SKIN, 0.98, 0.2);
  const scarf = part(new THREE.SphereGeometry(0.15, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), palette.gold, 0.99, 0.3);
  const book = part(new THREE.BoxGeometry(0.22, 0.28, 0.05), palette.nila, 0.62, 0.3);
  book.position.set(0.18, 0.62, 0.08);
  group.add(skirt, blouse, head, scarf, book);
  return group;
}
