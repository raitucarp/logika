import type * as THREE from "three";

export type AssemblyVariant =
  | "spice-tray"
  | "lotus-nest"
  | "bamboo-beads"
  | "twin-ponds";

export const STAGE_TITLES: Record<AssemblyVariant, string> = {
  "spice-tray": "Baki Rempah Nusantara",
  "lotus-nest": "Kelopak Teratai Berlapis",
  "bamboo-beads": "Taman Terasering & Kalung Manik",
  "twin-ponds": "Taman Dua Kolam Teratai",
};

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

export interface SharedPBRPack {
  teakPBR: PBRTextureSet;
  darkTeakPBR: PBRTextureSet;
  rattanPBR: PBRTextureSet;
  leafOuterPBR: PBRTextureSet;
  leafInnerPBR: PBRTextureSet;
  coralPetalPBR: PBRTextureSet;
  goldPetalPBR: PBRTextureSet;
  clayPBR: PBRTextureSet;
  amberCeramicPBR: PBRTextureSet;
  tealCeramicPBR: PBRTextureSet;
  jadeWaterPBR: PBRTextureSet;
  amberWaterPBR: PBRTextureSet;
  tealWaterPBR: PBRTextureSet;
}

export interface InteractivePartSpec {
  stepNumber: number;
  label: string;
  group: THREE.Group;
  assembledPos: THREE.Vector3;
  explodedPos: THREE.Vector3;
  socketRadius: number;
  socketRing?: THREE.Mesh;
}

export type PartRegistrar = (
  stepNumber: number,
  label: string,
  group: THREE.Group,
  assembledPos: THREE.Vector3,
  explodedPos: THREE.Vector3,
  socketRadius?: number
) => void;
