import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import type { SharedSurfacePack } from "./types";
import { createBadgeMaterials, type BadgeMaterials } from "./sculpt-badge-materials";

/** Materials of the begawe: the teak/rattan bundle plus pandan mat, china, clay kobokan, water, cords, cloths and skin. */
export interface BegibungMaterials extends BadgeMaterials {
  readonly pandan: THREE.MeshStandardMaterial;
  readonly ground: THREE.MeshStandardMaterial;
  readonly china: THREE.MeshStandardMaterial;
  readonly band: THREE.MeshStandardMaterial;
  readonly bowl: THREE.MeshStandardMaterial;
  readonly water: THREE.MeshStandardMaterial;
  readonly lime: THREE.MeshStandardMaterial;
  readonly skin: THREE.MeshStandardMaterial;
  readonly tembolaq: THREE.MeshStandardMaterial;
  readonly cordTeal: THREE.MeshStandardMaterial;
  readonly cordGold: THREE.MeshStandardMaterial;
  readonly cloths: THREE.MeshStandardMaterial[];
  readonly stone: THREE.MeshStandardMaterial;
  readonly ghost: THREE.MeshStandardMaterial;
}

/** Four guests round one dulang (radius of their circle), and where the plates and kobokan go. */
export const GUESTS = 4;
export const GUEST_RADIUS = 0.62;
export const PLATE_RADIUS = 0.4;
export const BOWL_SIDE = 0.15;
/** Height of the berugaq floor above the yard, and its size. */
export const FLOOR_HEIGHT = 0.26;
export const FLOOR_WIDTH = 2.3;
export const FLOOR_DEPTH = 1.7;

/** Angle of guest i (t₁ front left, then round): the four guests sit on the diagonals of the floor. */
export const guestAngle = (index: number) => Math.PI * 0.75 - (index * Math.PI) / 2;
export const polar = (radius: number, angle: number, y = 0) =>
  new THREE.Vector3(radius * Math.cos(angle), y, radius * Math.sin(angle));
/** The kobokan of guest i: right of the plate, seen from the guest. */
export const bowlSpot = (index: number, y = 0) => {
  const angle = guestAngle(index);
  return polar(PLATE_RADIUS, angle, y).add(
    new THREE.Vector3(Math.sin(angle), 0, -Math.cos(angle)).multiplyScalar(BOWL_SIDE)
  );
};

/** Red, yellow and black woven bands of a tembolaq. */
function bands() {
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

const standard = (color: number, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness });
const glow = (color: number) =>
  new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.7, roughness: 0.4 });

const createCloth = (color: number) => standard(color, 0.75);

export function createBegibungMaterials(surface: SharedSurfacePack): BegibungMaterials {
  return {
    ...createBadgeMaterials(surface),
    pandan: standard(0xd8b878, 0.85),
    ground: standard(0xcbb089, 0.95),
    china: standard(0xf8f2e6, 0.35),
    band: standard(0x2f5d8a, 0.4),
    bowl: standard(0xb5653a, 0.7),
    water: new THREE.MeshStandardMaterial({ color: 0x8fc4cf, roughness: 0.08, metalness: 0.1 }),
    lime: standard(0xa8c94a, 0.6),
    skin: standard(0x8a5a3a, 0.7),
    tembolaq: new THREE.MeshStandardMaterial({ map: bands(), roughness: 0.8, side: THREE.DoubleSide }),
    cordTeal: glow(0x2bb3a3),
    cordGold: glow(0xe6be5c),
    cloths: map([0x8a2b2b, 0x2f3d6b, 0x2f6b4a, 0x6b2f5a], createCloth),
    stone: standard(0xb9ab92, 0.9),
    ghost: new THREE.MeshStandardMaterial({
      color: 0x8a2b2b,
      roughness: 0.8,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    }),
  };
}

/** A painted name card (t₁, p₂, 0, 2, …), facing +z. */
export function card(text: string, background = "#f1e3c4", foreground = "#2a1a10", width = 0.13, height = 0.08) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 80;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = background;
    context.fillRect(0, 0, 128, 80);
    context.strokeStyle = foreground;
    context.lineWidth = 3;
    context.strokeRect(3, 3, 122, 74);
    context.fillStyle = foreground;
    context.font = "bold 46px Georgia, serif";
    const fit = Math.min(46, Math.floor((46 * 116) / Math.max(1, context.measureText(text).width)));
    context.font = `bold ${fit}px Georgia, serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, 64, 43);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide })
  );
}
