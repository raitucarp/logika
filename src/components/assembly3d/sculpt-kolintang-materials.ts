import * as THREE from "three";
import { forEach } from "lodash-es";
import type { SharedSurfacePack } from "./types";
import { createBadgeMaterials, type BadgeMaterials } from "./sculpt-badge-materials";
import { place } from "./sculpt-mirror-shelf";
import { BEATS, SONGS } from "./sculpt-kolintang-example";

/** Materials of Oma Tine's sanggar: the teak bundle plus bar woods, felt, the teal of her own row, ghost bars and a slate. */
export interface KolintangMaterials extends BadgeMaterials {
  readonly barDark: THREE.MeshStandardMaterial;
  readonly cempaka: THREE.MeshStandardMaterial;
  readonly felt: THREE.MeshStandardMaterial;
  readonly rope: THREE.MeshStandardMaterial;
  readonly oma: THREE.MeshStandardMaterial;
  readonly ghost: THREE.MeshStandardMaterial;
  readonly glow: THREE.MeshStandardMaterial;
  readonly slate: THREE.MeshStandardMaterial;
  readonly floor: THREE.MeshStandardMaterial;
}

/** Bar pitch along a row, row pitch back to front, how much each later row rises, bar size. */
export const BAR_GAP = 0.26;
export const ROW_GAP = 0.34;
export const ROW_RISE = 0.07;
export const BAR_WIDTH = 0.2;
export const BAR_THICKNESS = 0.03;
/** Height of the bars of song row 1 above the floor, and how far in front of it Oma's row stands. */
export const BAR_Y = 0.5;
export const OMA_DELTA_Z = 0.5;

/** Stand coordinates: x of beat n, z of song row k (row 1 in front), y of its bars; Oma's row in front of row 1. */
export const barX = (beat: number) => (beat - (BEATS + 1) / 2) * BAR_GAP;
export const rowZ = (song: number) => -(song - 1) * ROW_GAP;
export const rowY = (song: number) => BAR_Y + (song - 1) * ROW_RISE;
export const OMA_Z = OMA_DELTA_Z;
export const OMA_Y = BAR_Y - 0.06;
/** Bar length: longer for the low beats at the left, like a real kolintang. */
export const barLength = (beat: number) => 0.3 - (0.08 * (beat - 1)) / (BEATS - 1);
export const BACK_Z = rowZ(SONGS);

export function createKolintangMaterials(surface: SharedSurfacePack): KolintangMaterials {
  return {
    ...createBadgeMaterials(surface),
    barDark: new THREE.MeshStandardMaterial({ color: 0x4a2d18, roughness: 0.55 }),
    cempaka: new THREE.MeshStandardMaterial({ color: 0xf0cf8f, roughness: 0.45 }),
    felt: new THREE.MeshStandardMaterial({ color: 0xb8322a, roughness: 0.9 }),
    rope: new THREE.MeshStandardMaterial({ color: 0x8a1f1a, roughness: 0.8 }),
    oma: new THREE.MeshStandardMaterial({ color: 0x1f5c6e, roughness: 0.5 }),
    ghost: new THREE.MeshStandardMaterial({
      color: 0x9aa3ad,
      roughness: 0.6,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    }),
    glow: new THREE.MeshStandardMaterial({
      color: 0xffc24d,
      emissive: 0xffa21a,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    }),
    slate: new THREE.MeshStandardMaterial({ color: 0x23303a, roughness: 0.85 }),
    floor: new THREE.MeshStandardMaterial({ color: 0x7a4e2d, roughness: 0.75 }),
  };
}

/** A flat board with chalk writing (canvas texture), facing +z. */
export function chalkBoard(lines: string[], width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = Math.round((512 * height) / width);
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#23303a";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#e9f3f1";
    context.font = "bold 52px Georgia, serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    const fillTextLine = (line: string, index: number) =>
      context.fillText(line, 256, ((index + 1) * canvas.height) / (lines.length + 1));
    forEach(lines, fillTextLine);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return place(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }),
    0,
    0,
    0
  );
}
