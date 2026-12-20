import * as THREE from "three";
import { map } from "lodash-es";
import { RUNNING_SHORTS } from "@/components/formats/labs/count-math";
import type { SharedSurfacePack } from "./types";
import { createBadgeMaterials, type BadgeMaterials } from "./sculpt-badge-materials";

/** Materials of the Betawi kampung by Setu Babakan: the teak/rattan bundle plus walls, roof tiles, lane, lake, lanterns and banners. */
export interface PalangMaterials extends BadgeMaterials {
  readonly walls: THREE.MeshStandardMaterial[];
  readonly roof: THREE.MeshStandardMaterial;
  readonly door: THREE.MeshStandardMaterial;
  readonly trim: THREE.MeshStandardMaterial;
  readonly plinth: THREE.MeshStandardMaterial;
  readonly sand: THREE.MeshStandardMaterial;
  readonly brick: THREE.MeshStandardMaterial;
  readonly water: THREE.MeshStandardMaterial;
  readonly leaf: THREE.MeshStandardMaterial;
  readonly paper: THREE.MeshStandardMaterial;
  readonly scrollGold: THREE.MeshStandardMaterial;
  readonly lanternOn: THREE.MeshStandardMaterial;
  readonly umbul: THREE.MeshStandardMaterial;
  readonly umbulStripe: THREE.MeshStandardMaterial;
  readonly ribbons: THREE.MeshPhysicalMaterial[];
  readonly pangsi: THREE.MeshStandardMaterial;
  readonly skin: THREE.MeshStandardMaterial;
}

/** The houses along the lane (b, m, j; scene units): spacing, size, roof pitch and the lane in front. */
export const COUNT = RUNNING_SHORTS.length;
export const GAP = 1.3;
export const HOUSE_WIDTH = 0.78;
export const WALL_HEIGHT = 0.42;
export const ROOF_TOP = 0.86;
export const PITCH = 0.62;
export const SLOPE = 0.56;
export const HOUSE_Z = -0.35;
export const LANE_Z = 0.75;

/** x of house i (0 … COUNT − 1), centred on the lane. */
export const houseX = (index: number) => (index - (COUNT - 1) / 2) * GAP;
/** Front edge of the eave, where each house's lantern hangs (in a house's own frame). */
export const EAVE = { y: ROOF_TOP - Math.sin(PITCH) * SLOPE - 0.02, z: -0.05 + Math.cos(PITCH) * SLOPE };

const ribbon = (color: number) =>
  new THREE.MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: 0.18, roughness: 0.35, clearcoat: 0.7 });

const createWall = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.85 });

export function createPalangMaterials(surface: SharedSurfacePack): PalangMaterials {
  const badge = createBadgeMaterials(surface);
  return {
    ...badge,
    walls: map([0xf3e1a6, 0xd9ead3, 0xf6d7c3, 0xe3e0f2], createWall),
    roof: new THREE.MeshStandardMaterial({ color: 0xa8432f, roughness: 0.75, side: THREE.DoubleSide }),
    door: new THREE.MeshStandardMaterial({ color: 0x2f6b4a, roughness: 0.6 }),
    trim: new THREE.MeshStandardMaterial({ color: 0xf8f4ea, roughness: 0.6 }),
    plinth: new THREE.MeshStandardMaterial({ color: 0xb9a58a, roughness: 0.9 }),
    sand: new THREE.MeshStandardMaterial({ color: 0xd9c29a, roughness: 0.95 }),
    brick: new THREE.MeshStandardMaterial({ color: 0xc27a52, roughness: 0.85 }),
    water: new THREE.MeshStandardMaterial({ color: 0x5e9fb2, roughness: 0.2, metalness: 0.2 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x4f8a45, roughness: 0.8 }),
    paper: new THREE.MeshStandardMaterial({ color: 0xf6efdc, roughness: 0.7 }),
    scrollGold: new THREE.MeshStandardMaterial({
      color: 0xf2c14e,
      emissive: 0x8a5a10,
      emissiveIntensity: 0.45,
      roughness: 0.4,
    }),
    lanternOn: new THREE.MeshStandardMaterial({
      color: 0xd9543a,
      emissive: 0xff6a3a,
      emissiveIntensity: 1.6,
      roughness: 0.4,
    }),
    umbul: new THREE.MeshStandardMaterial({
      color: 0xf2b632,
      emissive: 0x7a4a08,
      emissiveIntensity: 0.25,
      side: THREE.DoubleSide,
    }),
    umbulStripe: new THREE.MeshStandardMaterial({ color: 0xd9543a, side: THREE.DoubleSide }),
    ribbons: map([0xd9543a, 0x2f8f6a, 0x3b5fa8, 0xc08a2e], ribbon),
    pangsi: new THREE.MeshStandardMaterial({ color: 0x24242a, roughness: 0.8 }),
    skin: new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 0.7 }),
  };
}
