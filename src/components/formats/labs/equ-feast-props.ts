import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { mesh } from "./equ-feast-figures";
import { addAll } from "@/lib/three-add";

export const TEAL = 0x2bb3a3;
export const CORAL = 0xf06449;
export const GOLD = 0xe6be5c;
const PLATE_H = 0.014;

/** Red, yellow and black bands of a woven tembolak (the conical food cover of a Sasak dulang). */
function tembolakTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  forEach(range(8), (i) => {
    if (!ctx) return;
    ctx.fillStyle = ["#b8322a", "#e8b84a", "#1f1a17", "#b8322a"][i % 4];
    ctx.fillRect(0, i * 8, 64, 8);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** A dulang: a footed wooden tray with a brass rim, under a woven tembolak cover. */
export function makeDulang(x: number, z: number) {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x7a4a26, roughness: 0.6 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xd4a84a, roughness: 0.3, metalness: 0.7 });
  g.add(mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.08, 18), wood, 0, 0.04, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.3, 0.28, 0.035, 28), wood, 0, 0.1, 0));
  const rim = mesh(new THREE.TorusGeometry(0.3, 0.012, 6, 40), brass, 0, 0.12, 0);
  rim.rotation.x = Math.PI / 2;
  g.add(rim);
  g.add(mesh(new THREE.ConeGeometry(0.27, 0.24, 24, 1, true), new THREE.MeshStandardMaterial({ map: tembolakTexture(), roughness: 0.8, side: THREE.DoubleSide }), 0, 0.24, 0));
  g.add(mesh(new THREE.SphereGeometry(0.03, 10, 8), brass, 0, 0.37, 0));
  g.position.set(x, 0, z);
  return g;
}

const china = () => new THREE.MeshStandardMaterial({ color: 0xf8f2e6, roughness: 0.35 });

/** A diner's plate, already on the mat before the feast begins (Frege's plates). */
export function makePlate(x: number, z: number, opacity = 1) {
  const mat = china();
  mat.transparent = opacity < 1;
  mat.opacity = opacity;
  const plate = mesh(new THREE.CylinderGeometry(0.085, 0.07, PLATE_H, 22), mat, x, PLATE_H / 2 + 0.008, z);
  const band = mesh(new THREE.TorusGeometry(0.075, 0.006, 6, 28), new THREE.MeshStandardMaterial({ color: 0x2f5d8a, roughness: 0.4, transparent: opacity < 1, opacity }), x, PLATE_H + 0.01, z);
  band.rotation.x = Math.PI / 2;
  return [plate, band];
}

/** A kobokan: a small clay bowl of water for washing hands, with a lime slice floating in it. */
export function makeKobokan() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.06, 0.042, 0.055, 18, 1, true), new THREE.MeshStandardMaterial({ color: 0xb5653a, roughness: 0.7, side: THREE.DoubleSide }), 0, 0.03, 0));
  g.add(mesh(new THREE.CircleGeometry(0.042, 16), new THREE.MeshStandardMaterial({ color: 0xb5653a, roughness: 0.7 }), 0, 0.004, 0).rotateX(-Math.PI / 2));
  g.add(mesh(new THREE.CircleGeometry(0.055, 18), new THREE.MeshStandardMaterial({ color: 0x8fc4cf, roughness: 0.1, metalness: 0.1 }), 0, 0.045, 0).rotateX(-Math.PI / 2));
  g.add(mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.004, 10), new THREE.MeshStandardMaterial({ color: 0xa8c94a, roughness: 0.6 }), 0.015, 0.048, 0.01));
  return g;
}

export interface BowlParts {
  readonly group: THREE.Group;
  readonly glow: THREE.MeshStandardMaterial;
}

/** A kobokan set down at (x, z), with a glowing cord back to its diner at (dx, dz): one link of the matching. */
export function makeBowl(x: number, z: number, dx: number, dz: number): BowlParts {
  const g = new THREE.Group();
  g.add(makeKobokan());
  const glow = new THREE.MeshStandardMaterial({ color: TEAL, emissive: TEAL, emissiveIntensity: 0.6, transparent: true, opacity: 0.85 });
  const v = new THREE.Vector3(dx - x, 0, dz - z);
  const len = Math.max(0.05, v.length() - 0.22);
  const u = v.normalize();
  const cord = mesh(new THREE.CylinderGeometry(0.009, 0.009, len, 6), glow, u.x * (0.07 + len / 2), 0.03, u.z * (0.07 + len / 2));
  cord.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), u);
  g.add(cord);
  g.position.set(x, 0, z);
  return { group: g, glow };
}

/** A flat ring lying on the mat (choice, hover, or a diner left without a plate). */
export function makeRing(color: number, radius = 0.22) {
  const ring = mesh(new THREE.TorusGeometry(radius, 0.014, 6, 40), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.8 }), 0, 0.015, 0);
  ring.rotation.x = Math.PI / 2;
  ring.visible = false;
  return ring;
}

/** Inaq Sinah's nampan of kobokan on a low woven stand (for the endless feast, a basket that never empties). */
export function makeStack(x: number, z: number, count: number, isBasket: boolean) {
  const g = new THREE.Group();
  const rattan = new THREE.MeshStandardMaterial({ color: 0xc9a35d, roughness: 0.8 });
  const r = 0.22;
  g.add(isBasket ? mesh(new THREE.CylinderGeometry(r, r * 0.8, 0.12, 24, 1, true), rattan, 0, 0.06, 0) : mesh(new THREE.CylinderGeometry(r, r, 0.04, 24), rattan, 0, 0.02, 0));
  /** Seven bowls to a layer (one in the middle, six round it), each layer resting on the one below. */
  const bowls = map(range(count), (k) => {
    const layer = Math.floor(k / 7);
    const idx = k % 7;
    const a = idx * (Math.PI / 3) + layer * (Math.PI / 6);
    const rr = idx === 0 ? 0 : 0.13;
    const bowl = makeKobokan();
    bowl.position.set(rr * Math.cos(a), (isBasket ? 0.01 : 0.04) + layer * 0.05, rr * Math.sin(a));
    return bowl;
  });
  addAll(g, ...bowls);
  g.position.set(x, 0, z);
  return { group: g, bowls };
}
