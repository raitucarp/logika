import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import type { SharedPBRPack } from "./types";
import { createBadgeMats, type BadgeMats } from "./sculpt-badge-mats";

/** Materials of the begawe: the teak/rattan bundle plus pandan mat, china, clay kobokan, water, cords, cloths and skin. */
export interface BegibungMats extends BadgeMats {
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
export const GUEST_R = 0.62;
export const PLATE_R = 0.4;
export const BOWL_SIDE = 0.15;
/** Height of the berugaq floor above the yard, and its size. */
export const FLOOR_H = 0.26;
export const FLOOR_W = 2.3;
export const FLOOR_D = 1.7;

/** Angle of guest i (t₁ front left, then round): the four guests sit on the diagonals of the floor. */
export const guestAngle = (i: number) => Math.PI * 0.75 - (i * Math.PI) / 2;
export const polar = (r: number, a: number, y = 0) => new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a));
/** The kobokan of guest i: right of the plate, seen from the guest. */
export const bowlSpot = (i: number, y = 0) => {
  const angle = guestAngle(i);
  return polar(PLATE_R, angle, y).add(new THREE.Vector3(Math.sin(angle), 0, -Math.cos(angle)).multiplyScalar(BOWL_SIDE));
};

/** Red, yellow and black woven bands of a tembolaq. */
function bands() {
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

const std = (color: number, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness });
const glow = (color: number) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.7, roughness: 0.4 });

export function createBegibungMats(pbr: SharedPBRPack): BegibungMats {
  return {
    ...createBadgeMats(pbr),
    pandan: std(0xd8b878, 0.85),
    ground: std(0xcbb089, 0.95),
    china: std(0xf8f2e6, 0.35),
    band: std(0x2f5d8a, 0.4),
    bowl: std(0xb5653a, 0.7),
    water: new THREE.MeshStandardMaterial({ color: 0x8fc4cf, roughness: 0.08, metalness: 0.1 }),
    lime: std(0xa8c94a, 0.6),
    skin: std(0x8a5a3a, 0.7),
    tembolaq: new THREE.MeshStandardMaterial({ map: bands(), roughness: 0.8, side: THREE.DoubleSide }),
    cordTeal: glow(0x2bb3a3),
    cordGold: glow(0xe6be5c),
    cloths: map([0x8a2b2b, 0x2f3d6b, 0x2f6b4a, 0x6b2f5a], (c) => std(c, 0.75)),
    stone: std(0xb9ab92, 0.9),
    ghost: new THREE.MeshStandardMaterial({ color: 0x8a2b2b, roughness: 0.8, transparent: true, opacity: 0.35, depthWrite: false }),
  };
}

/** A painted name card (t₁, p₂, 0, 2, …), facing +z. */
export function card(text: string, bg = "#f1e3c4", fg = "#2a1a10", w = 0.13, h = 0.08) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 80;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 128, 80);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 3;
    ctx.strokeRect(3, 3, 122, 74);
    ctx.fillStyle = fg;
    ctx.font = "bold 46px Georgia, serif";
    const fit = Math.min(46, Math.floor((46 * 116) / Math.max(1, ctx.measureText(text).width)));
    ctx.font = `bold ${fit}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 64, 43);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide }));
}
