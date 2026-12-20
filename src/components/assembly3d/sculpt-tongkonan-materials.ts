import * as THREE from "three";
import { forEach } from "lodash-es";
import type { SharedSurfacePack } from "./types";
import { createBadgeMaterials, type BadgeMaterials } from "./sculpt-badge-materials";
import { carvedTexture } from "@/components/formats/labs/real-line-bench-props";
import { place } from "./sculpt-mirror-shelf";

/** Materials of the carpenters' yard: the teak bundle plus plank floor, two carved panels, overlap, bare corners, bamboo. */
export interface TongkonanMaterials extends BadgeMaterials {
  readonly ground: THREE.MeshStandardMaterial;
  readonly plank: THREE.MeshStandardMaterial;
  readonly seam: THREE.MeshStandardMaterial;
  readonly carvedFirst: THREE.MeshStandardMaterial;
  readonly carvedSecond: THREE.MeshStandardMaterial;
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

const standard = (color: number, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness });
const clear = (color: number, opacity: number) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.5, transparent: true, opacity, depthWrite: false });

export function createTongkonanMaterials(surface: SharedSurfacePack): TongkonanMaterials {
  return {
    ...createBadgeMaterials(surface),
    ground: standard(0xc9ad84, 0.95),
    plank: standard(0xd9b27a, 0.75),
    seam: standard(0x6b4226, 0.8),
    carvedFirst: new THREE.MeshStandardMaterial({ map: carvedTexture("#a8322a", "#e8b84a"), roughness: 0.6 }),
    carvedSecond: new THREE.MeshStandardMaterial({ map: carvedTexture("#d9a43a", "#a8322a"), roughness: 0.6 }),
    carvedWall: new THREE.MeshStandardMaterial({ map: carvedTexture("#8a2a22", "#e8b84a"), roughness: 0.7 }),
    overlap: clear(0xe98a3a, 0.5),
    orange: new THREE.MeshStandardMaterial({
      color: 0xe98a3a,
      emissive: 0x7a3a0a,
      emissiveIntensity: 0.45,
      roughness: 0.4,
    }),
    open: clear(0x2a9d8f, 0.3),
    teal: new THREE.MeshStandardMaterial({
      color: 0x1f8f86,
      emissive: 0x0b4a44,
      emissiveIntensity: 0.4,
      roughness: 0.4,
    }),
    bamboo: standard(0xd9b66a, 0.5),
    roof: standard(0x3a332a, 0.95),
    ink: standard(0x2b1a0e, 0.6),
    hot: new THREE.MeshStandardMaterial({
      color: 0xc0392b,
      emissive: 0x5a120a,
      emissiveIntensity: 0.6,
      roughness: 0.4,
    }),
  };
}

/** The running example: a floor of side 7 boards, two panels of side 5; one board is U wide. */
export const FLOOR_SIDE = 7;
export const PANEL_SIDE = 5;
export const BOARD_WIDTH = 0.3;
export const SIDE = FLOOR_SIDE * BOARD_WIDTH;
/** Height of the floor top above the yard. */
export const FLOOR_TOP = 0.36;
/** Every painted number plate: large enough that its numeral still reads on a phone. */
export const TAG = { width: 0.32, height: 0.2 };

/** A square outline of four bars, side w, centred on the origin at height y. */
export function squareFrame(sideLength: number, material: THREE.Material, y: number, bar = 0.035) {
  const group = new THREE.Group();
  const placeFrameBars = (side: number) => {
    group.add(place(new THREE.BoxGeometry(sideLength + bar, bar, bar), material, 0, y, (side * sideLength) / 2));
    group.add(place(new THREE.BoxGeometry(bar, bar, sideLength + bar), material, (side * sideLength) / 2, y, 0));
  };
  forEach([-1, 1], placeFrameBars);
  return group;
}
