import * as THREE from "three";
import { map } from "lodash-es";
import type { SharedSurfacePack } from "./types";
import { createBadgeMaterials, type BadgeMaterials } from "./sculpt-badge-materials";
import { place } from "./sculpt-mirror-shelf";

/** Materials of the Lengkuas lighthouse: the badge-market bundle plus paint, granite, sand, sea, glass and lamp lights. */
export interface SuarMaterials extends BadgeMaterials {
  readonly paint: THREE.MeshStandardMaterial;
  readonly granite: THREE.MeshStandardMaterial[];
  readonly sand: THREE.MeshStandardMaterial;
  readonly sea: THREE.MeshStandardMaterial;
  readonly glass: THREE.MeshStandardMaterial;
  readonly paper: THREE.MeshStandardMaterial;
  readonly darkLamp: THREE.MeshStandardMaterial;
  /** Lantern glass of each signal, in the order of A. */
  readonly glasses: THREE.MeshStandardMaterial[];
  /** The warm light of the lamp's beams. */
  readonly beam: THREE.MeshBasicMaterial;
}

/** Lantern glass of the signals of A: p putih, m merah, h hijau, k kuning, j jingga. */
export const SIGNAL_COLORS = [0xf2efe8, 0xe5533d, 0x3fbf7f, 0xf2c14e, 0xf08a3c];
/** The replies of B as light patterns: a aman (one long beam), b batu (three short blinks), s singgah (a slow sweep), t tunggu (two slow blinks). */
export type ReplyGlyph = "long" | "short3" | "sweep" | "slow2";
export const REPLY_GLYPHS: ReplyGlyph[] = ["long", "short3", "sweep", "slow2"];
/** Pak Darwis's book f as reply indices per signal p, m, h, k, j; -1 = an empty page (f(k)↑, f(j)↑). */
export const VALUES = [0, 1, 2, -1, -1];
/** Hull colour of each boat. */
export const HULLS = [0x8a3b2b, 0x2d5f8a, 0x3f7a4a, 0x8a6b2d, 0x5a3f7a];

/** Where the island stands (x, z) and where the lamp burns above the sea. */
export const TOWER_AT = new THREE.Vector2(0, -0.85);
export const TOWER_HEIGHT = 1.55;
export const ISLAND_TOP = 0.14;
export const LAMP_Y = ISLAND_TOP + TOWER_HEIGHT + 0.14;
/** Height of a boat's lantern above the water. */
export const LANTERN_Y = 0.42;

const toBoatPoint = (_: number, index: number) => {
  const angle = (0.18 + (0.64 * index) / (VALUES.length - 1)) * Math.PI;
  return new THREE.Vector2(TOWER_AT.x + 1.95 * Math.cos(angle), TOWER_AT.y + 1.95 * Math.sin(angle));
};

/** Boats ride an arc in front of the island, one per signal. */
export const BOAT_AT = map(VALUES, toBoatPoint);

const glassMaterial = (color: number) =>
  new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.8, roughness: 0.2 });

const createMeshStandardMaterial = (color: number) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true });

export const createSuarMaterials = (surface: SharedSurfacePack): SuarMaterials => ({
  ...createBadgeMaterials(surface),
  paint: new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.45, metalness: 0.2 }),
  granite: map([0x9e9189, 0xb7a99d, 0x857a73], createMeshStandardMaterial),
  sand: new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.95 }),
  sea: new THREE.MeshStandardMaterial({ color: 0x1d5f7a, roughness: 0.3, metalness: 0.15 }),
  glass: new THREE.MeshStandardMaterial({ color: 0xbfe3f2, roughness: 0.05, transparent: true, opacity: 0.3 }),
  paper: new THREE.MeshStandardMaterial({ color: 0xf4ecd8, roughness: 0.9, side: THREE.DoubleSide }),
  darkLamp: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 }),
  glasses: map(SIGNAL_COLORS, glassMaterial),
  beam: new THREE.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: 0.5, depthWrite: false }),
});

/** A rod between two points (beams, masts, rails). */
export function rod(material: THREE.Material, from: THREE.Vector3, to: THREE.Vector3, radius = 0.02) {
  const mesh = place(new THREE.CylinderGeometry(radius, radius, from.distanceTo(to), 10), material, 0, 0, 0);
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  return mesh;
}

/** A small glyph of a reply's light pattern, lying in the x–y plane: a bar, three dots, an arc, or two dots. */
export function replyGlyph(material: THREE.Material, glyph: ReplyGlyph, size = 0.05) {
  const group = new THREE.Group();
  const dot = (x: number) => place(new THREE.SphereGeometry(size * 0.22, 10, 8), material, x, 0, 0);
  const parts = {
    long: () => [place(new THREE.BoxGeometry(size * 1.6, size * 0.3, size * 0.2), material, 0, 0, 0)],
    short3: () => {
      const createBlinkDot = (dotOffset: number) => dot(dotOffset * size * 0.6);
      return map([-1, 0, 1], createBlinkDot);
    },
    sweep: () => [place(new THREE.TorusGeometry(size * 0.6, size * 0.12, 6, 16, Math.PI), material, 0, -size * 0.3, 0)],
    slow2: () => {
      const createSlowDot = (side: number) => dot(side * size * 0.45);
      return map([-1, 1], createSlowDot);
    },
  }[glyph]();
  group.add(...parts);
  return group;
}
