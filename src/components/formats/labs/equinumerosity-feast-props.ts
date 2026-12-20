import * as THREE from "three";
import { forEach, range } from "lodash-es";
import { mesh } from "./equinumerosity-feast-figures";
export const CORAL = 0xf06449;
export const GOLD = 0xe6be5c;
const PLATE_HEIGHT = 0.014;

/** Red, yellow and black bands of a woven tembolak (the conical food cover of a Sasak dulang). */
function tembolakTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  const paintWovenBand = (index: number) => {
    if (!context) return;
    context.fillStyle = ["#b8322a", "#e8b84a", "#1f1a17", "#b8322a"][index % 4];
    context.fillRect(0, index * 8, 64, 8);
  };
  forEach(range(8), paintWovenBand);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** A dulang: a footed wooden tray with a brass rim, under a woven tembolak cover. */
export function makeDulang(x: number, z: number) {
  const group = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x7a4a26, roughness: 0.6 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xd4a84a, roughness: 0.3, metalness: 0.7 });
  group.add(mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.08, 18), wood, 0, 0.04, 0));
  group.add(mesh(new THREE.CylinderGeometry(0.3, 0.28, 0.035, 28), wood, 0, 0.1, 0));
  const rim = mesh(new THREE.TorusGeometry(0.3, 0.012, 6, 40), brass, 0, 0.12, 0);
  rim.rotation.x = Math.PI / 2;
  group.add(rim);
  group.add(
    mesh(
      new THREE.ConeGeometry(0.27, 0.24, 24, 1, true),
      new THREE.MeshStandardMaterial({ map: tembolakTexture(), roughness: 0.8, side: THREE.DoubleSide }),
      0,
      0.24,
      0
    )
  );
  group.add(mesh(new THREE.SphereGeometry(0.03, 10, 8), brass, 0, 0.37, 0));
  group.position.set(x, 0, z);
  return group;
}

const china = () => new THREE.MeshStandardMaterial({ color: 0xf8f2e6, roughness: 0.35 });

/** A diner's plate, already on the mat before the feast begins (Frege's plates). */
export function makePlate(x: number, z: number, opacity = 1) {
  const material = china();
  material.transparent = opacity < 1;
  material.opacity = opacity;
  const plate = mesh(
    new THREE.CylinderGeometry(0.085, 0.07, PLATE_HEIGHT, 22),
    material,
    x,
    PLATE_HEIGHT / 2 + 0.008,
    z
  );
  const band = mesh(
    new THREE.TorusGeometry(0.075, 0.006, 6, 28),
    new THREE.MeshStandardMaterial({ color: 0x2f5d8a, roughness: 0.4, transparent: opacity < 1, opacity }),
    x,
    PLATE_HEIGHT + 0.01,
    z
  );
  band.rotation.x = Math.PI / 2;
  return [plate, band];
}

/** A flat ring lying on the mat (choice, hover, or a diner left without a plate). */
export function makeRing(color: number, radius = 0.22) {
  const ring = mesh(
    new THREE.TorusGeometry(radius, 0.014, 6, 40),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.8 }),
    0,
    0.015,
    0
  );
  ring.rotation.x = Math.PI / 2;
  ring.visible = false;
  return ring;
}
