import { DoubleSide } from "three";
import { DALUANG_COLORS } from "./palette";

/**
 * Surfaces of Realisme Daluang: believable light and matter, styled colour. Wood, stone and cloth stay matte and
 * warm; metal reflects the scene's own mood; only gilded playable pieces and light sources glow.
 */
export const DALUANG_MATERIALS = {
  carvedWood: { color: "#8a5a34", roughness: 0.72, metalness: 0 },
  riverStone: { color: "#8f877a", roughness: 0.93, metalness: 0 },
  wovenCloth: { color: DALUANG_COLORS.soga, roughness: 0.88, sheen: 1, sheenRoughness: 0.45, sheenColor: "#f2b58c" },
  bronze: { color: "#a86f3a", roughness: 0.3, metalness: 1 },
  leaf: { color: "#4e7a3c", roughness: 0.62, sheen: 0.5, sheenColor: "#cfe39a", side: DoubleSide },
  water: {
    color: DALUANG_COLORS.nila,
    roughness: 0.05,
    metalness: 0,
    transmission: 0.4,
    thickness: 1.2,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
  },
  glass: { color: "#e3f0ea", thickness: 0.7, roughness: 0.04, ior: 1.45, chromaticAberration: 0.04, backside: true },
  /** Brighter than white, so the finishing glow picks it up. */
  energy: { color: "#3fc4d2", emissive: "#17aebf", emissiveIntensity: 4, toneMapped: false },
  /** Thin gold leaf, kept for pieces a player can use; it glows faintly. */
  prada: {
    color: DALUANG_COLORS.gold,
    metalness: 0.75,
    roughness: 0.3,
    emissive: DALUANG_COLORS.gold,
    emissiveIntensity: 0.9,
    toneMapped: false,
  },
  ground: { color: "#d8c6a2", roughness: 0.96, metalness: 0 },
  /** Kampung things: glazed cement tile, painted zinc sheet, fired clay, banana stem and bare earth. */
  glazedTile: { roughness: 0.38, metalness: 0 },
  paintedZinc: { roughness: 0.55, metalness: 0.35 },
  firedClay: { color: "#b4583a", roughness: 0.82, metalness: 0 },
  bananaStem: { color: "#7c8a45", roughness: 0.7, metalness: 0 },
  earth: { roughness: 0.97, metalness: 0 },
  /** The cut face of the ground under a diorama: dark, cool soil that frames the scene instead of competing. */
  soil: { color: "#4f3b33", roughness: 1, metalness: 0 },
} as const;
