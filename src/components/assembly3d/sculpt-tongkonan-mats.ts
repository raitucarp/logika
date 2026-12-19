import * as THREE from "three";
import { forEach } from "lodash-es";
import type { SharedPBRPack } from "./types";
import { createBadgeMats, type BadgeMats } from "./sculpt-badge-mats";
import { carvedTexture } from "@/components/formats/labs/rln-bench-props";
import { place } from "./sculpt-mirror-shelf";

/** Materials of the carpenters' yard: the teak bundle plus plank floor, two carved panels, overlap, bare corners, bamboo. */
export interface TongkonanMats extends BadgeMats {
  readonly ground: THREE.MeshStandardMaterial;
  readonly plank: THREE.MeshStandardMaterial;
  readonly seam: THREE.MeshStandardMaterial;
  readonly carvedA: THREE.MeshStandardMaterial;
  readonly carvedB: THREE.MeshStandardMaterial;
  readonly carvedWall: THREE.MeshStandardMaterial;
  readonly overlap: THREE.MeshStandardMaterial;
  readonly orange: THREE.MeshStandardMaterial;
  readonly open: THREE.MeshStandardMaterial;
  readonly teal: THREE.MeshStandardMaterial;
  readonly bamboo: THREE.MeshStandardMaterial;
  readonly roof: THREE.MeshStandardMaterial;
  readonly ink: THREE.MeshStandardMaterial;
  readonly hot: THREE.MeshStandardMaterial;
}

const std = (color: number, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness });
const clear = (color: number, opacity: number) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.5, transparent: true, opacity, depthWrite: false });

export function createTongkonanMats(pbr: SharedPBRPack): TongkonanMats {
  return {
    ...createBadgeMats(pbr),
    ground: std(0xc9ad84, 0.95),
    plank: std(0xd9b27a, 0.75),
    seam: std(0x6b4226, 0.8),
    carvedA: new THREE.MeshStandardMaterial({ map: carvedTexture("#a8322a", "#e8b84a"), roughness: 0.6 }),
    carvedB: new THREE.MeshStandardMaterial({ map: carvedTexture("#d9a43a", "#a8322a"), roughness: 0.6 }),
    carvedWall: new THREE.MeshStandardMaterial({ map: carvedTexture("#8a2a22", "#e8b84a"), roughness: 0.7 }),
    overlap: clear(0xe98a3a, 0.5),
    orange: new THREE.MeshStandardMaterial({ color: 0xe98a3a, emissive: 0x7a3a0a, emissiveIntensity: 0.45, roughness: 0.4 }),
    open: clear(0x2a9d8f, 0.3),
    teal: new THREE.MeshStandardMaterial({ color: 0x1f8f86, emissive: 0x0b4a44, emissiveIntensity: 0.4, roughness: 0.4 }),
    bamboo: std(0xd9b66a, 0.5),
    roof: std(0x3a332a, 0.95),
    ink: std(0x2b1a0e, 0.6),
    hot: new THREE.MeshStandardMaterial({ color: 0xc0392b, emissive: 0x5a120a, emissiveIntensity: 0.6, roughness: 0.4 }),
  };
}

/** The running example: a floor of side 7 boards, two panels of side 5; one board is U wide. */
export const M = 7;
export const N = 5;
export const U = 0.3;
export const SIDE = M * U;
/** Height of the floor top above the yard. */
export const FLOOR_TOP = 0.36;
/** Every painted number plate: large enough that its numeral still reads on a phone. */
export const TAG = { w: 0.32, h: 0.2 };

/** A square outline of four bars, side w, centred on the origin at height y. */
export function squareFrame(w: number, mat: THREE.Material, y: number, bar = 0.035) {
  const group = new THREE.Group();
  forEach([-1, 1], (side) => {
    group.add(place(new THREE.BoxGeometry(w + bar, bar, bar), mat, 0, y, (side * w) / 2));
    group.add(place(new THREE.BoxGeometry(bar, bar, w + bar), mat, (side * w) / 2, y, 0));
  });
  return group;
}
