import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import type { SharedPBRPack } from "./types";
import { createBadgeMats, type BadgeMats } from "./sculpt-badge-mats";
import { place } from "./sculpt-mirror-shelf";

/** Materials of the longhouse on the Kahayan: the badge bundle plus ironwood, bark walls, shingles, bank, river and lamps. */
export interface BetangMats extends BadgeMats {
  readonly ulin: THREE.MeshStandardMaterial;
  readonly bark: THREE.MeshStandardMaterial;
  readonly shingle: THREE.MeshStandardMaterial;
  readonly bank: THREE.MeshStandardMaterial;
  readonly river: THREE.MeshStandardMaterial;
  readonly doorLeaf: THREE.MeshStandardMaterial;
  readonly elderDoor: THREE.MeshStandardMaterial;
  readonly lamp: THREE.MeshStandardMaterial;
  readonly skin: THREE.MeshStandardMaterial;
  readonly path: THREE.MeshStandardMaterial;
}

/** The bilik doors of the diorama, left wing to right wing; 0 is the door at the head of the staircase. */
export const DOORS = range(-4, 5);
export const GAP = 0.5;
export const BASE_Y = -0.6;
export const FLOOR_Y = 0;
/** Front face of the long wall of the bilik, and the height of the wall. */
export const WALL_Z = -0.42;
export const WALL_H = 0.85;
/** Half the length of the house: it runs on past the last door drawn, cut open at both ends. */
export const HALF_LEN = 2.75;
/** The hop over the staircase: f(1), f(2), … = 0, 1, −1, 2, −2, … (the source's enumeration of ℤ). */
export const HOP = [0, 1, -1, 2, -2, 3, -3, 4, -4];
/** The turn at which door d is called in the hop order. */
export const turnOf = (d: number) => (d > 0 ? 2 * d : -2 * d + 1);

const std = (color: number, roughness = 0.8, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, ...extra });

export const createBetangMats = (pbr: SharedPBRPack): BetangMats => ({
  ...createBadgeMats(pbr),
  ulin: std(0x3b2a1e, 0.65),
  bark: std(0xb98e5c, 0.9),
  shingle: std(0x4a3526, 0.9),
  bank: std(0x6f7d4a, 0.95),
  river: std(0x7a6440, 0.25, { metalness: 0.1 }),
  doorLeaf: std(0x7a5232),
  elderDoor: std(0x8f3b2a),
  lamp: std(0xffe2a8, 0.3, { emissive: 0xffb347, emissiveIntensity: 1.2 }),
  skin: std(0xb5835a, 0.7),
  path: std(0x2bb3a3, 0.35, { emissive: 0x0b4a44, emissiveIntensity: 0.5 }),
});

/** Moves every child so the group's origin sits at `anchor` (world units): each part gets its own socket. */
export function anchored(g: THREE.Group, anchor: THREE.Vector3) {
  forEach(g.children, ({ position }) => position.sub(anchor));
  return g;
}

/** A painted strip of numbers (door numbers or turns), one cell per door, as a canvas texture on a thin plank. */
export function numberStrip(texts: string[], ink: string, ground: string, cellW: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 96 * texts.length;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = ink;
    ctx.font = "bold 40px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    forEach(texts, (s, i) => ctx.fillText(s, 96 * i + 48, 34));
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 });
  return place(new THREE.BoxGeometry(cellW * texts.length, height, 0.015), mat, 0, 0, 0);
}

/** Door numbers as written: −4 … 4, with a true minus sign. */
export const doorTexts = () => map(DOORS, (d) => (d < 0 ? `−${-d}` : String(d)));
