import * as THREE from "three";
import type { SharedSurfacePack } from "./types";
import { createBadgeMaterials, type BadgeMaterials } from "./sculpt-badge-materials";

/** Materials of the lakeside at Limboto: the teak bundle plus lake water, mud, hills, the cream gauge face and the ribbons. */
export interface LimbotoMaterials extends BadgeMaterials {
  readonly bed: THREE.MeshStandardMaterial;
  readonly shore: THREE.MeshStandardMaterial;
  readonly hill: THREE.MeshStandardMaterial;
  readonly lake: THREE.MeshStandardMaterial;
  readonly flood: THREE.MeshStandardMaterial;
  readonly face: THREE.MeshStandardMaterial;
  readonly ink: THREE.MeshStandardMaterial;
  readonly wet: THREE.MeshStandardMaterial;
  readonly ribbonAmber: THREE.MeshStandardMaterial;
  readonly ribbonRed: THREE.MeshStandardMaterial;
  readonly plank: THREE.MeshStandardMaterial;
  readonly zinc: THREE.MeshStandardMaterial;
  readonly bamboo: THREE.MeshStandardMaterial;
  readonly drum: THREE.MeshStandardMaterial;
  readonly net: THREE.MeshStandardMaterial;
  readonly leaf: THREE.MeshStandardMaterial;
  readonly mirror: THREE.MeshStandardMaterial;
}

const standard = (color: number, roughness = 0.75) => new THREE.MeshStandardMaterial({ color, roughness });
const glass = (color: number, opacity: number) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness: 0.15,
    metalness: 0.05,
    transparent: true,
    opacity,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
const glow = (color: number, emissive: number) =>
  new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 0.55, roughness: 0.4 });

export function createLimbotoMaterials(surface: SharedSurfacePack): LimbotoMaterials {
  return {
    ...createBadgeMaterials(surface),
    bed: standard(0x9c9468, 0.95),
    shore: standard(0xc7b487, 0.95),
    hill: standard(0x86a86e, 0.95),
    lake: glass(0x4f9fb0, 0.45),
    flood: glass(0x2a9d8f, 0.35),
    face: standard(0xf6efdf, 0.6),
    ink: standard(0x2b2118, 0.6),
    wet: glow(0x1f7f78, 0x0d4a44),
    ribbonAmber: glow(0xe2a93b, 0x6a4a0a),
    ribbonRed: glow(0xe0603f, 0x5a1a0a),
    plank: standard(0xb98a58, 0.8),
    zinc: standard(0x9aa3a6, 0.45),
    bamboo: standard(0xd9b66a, 0.55),
    drum: standard(0x2f6fa8, 0.4),
    net: new THREE.MeshStandardMaterial({
      color: 0x29443f,
      roughness: 0.9,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    }),
    leaf: standard(0x4f8a3a, 0.7),
    mirror: new THREE.MeshStandardMaterial({ color: 0xdfe8ee, metalness: 0.9, roughness: 0.08 }),
  };
}

/** The running example: one unit of the post is U tall; the dry-season water (tanda nol) stands ZERO above the lake bed. */
export const UNIT_HEIGHT = 0.5;
export const ZERO = 0.4;
/** Notches run from LO to HI, every 1/D. */
export const low = -1;
export const high = 2.5;
export const DENOMINATOR = 4;
/** The floor of the stilt houses stands at tanda 2: no flood has reached it. */
export const HOUSE_AT = 2;
/** Height above the lake bed of the value v on the post. */
export const lift = (postValue: number) => ZERO + postValue * UNIT_HEIGHT;
