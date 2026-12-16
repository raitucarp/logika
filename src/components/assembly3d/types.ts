import type * as THREE from "three";
import assembly3dCopy from "@/data/copy/assembly3d.json";

export type AssemblyVariant =
  | "spice-tray"
  | "lotus-nest"
  | "bamboo-beads"
  | "twin-ponds"
  | "coordinate-bridge"
  | "mirror-vortex"
  | "three-objections"
  | "woven-mat"
  | "seven-badges"
  | "stepped-terrace"
  | "kin-village"
  | "spice-harbor"
  | "banyan-lineage"
  | "relation-loom"
  | "rice-mill"
  | "saman-row"
  | "batik-plot"
  | "lontara-ledger"
  | "sago-line"
  | "lighthouse-codes"
  | "betang-roll"
  | "salt-pans"
  | "herb-drawers"
  | "jalur-seats"
  | "kolintang-rows"
  | "carbide-cannons"
  | "palang-invites"
  | "begibung-trays"
  | "korakora-strait"
  | "muncar-ledger"
  | "kerinci-blend"
  | "tongkonan-squares"
  | "limboto-gauge"
  | "sasando-strings"
  | "musi-twin"
  | "sandeq-hull";

export const STAGE_TITLES: Record<AssemblyVariant, string> = assembly3dCopy.stageTitles;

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
