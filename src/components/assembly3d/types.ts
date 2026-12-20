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

export const STAGE_TITLES: Readonly<Record<AssemblyVariant, string>> = assembly3dCopy.stageTitles;

export interface SurfaceTextureSet {
  readonly map: THREE.CanvasTexture;
  readonly bumpMap: THREE.CanvasTexture;
  readonly roughnessMap: THREE.CanvasTexture;
}

type SharedTextureName =
  | "teakPBR"
  | "darkTeakPBR"
  | "rattanPBR"
  | "leafOuterPBR"
  | "leafInnerPBR"
  | "coralPetalPBR"
  | "goldPetalPBR"
  | "clayPBR"
  | "amberCeramicPBR"
  | "tealCeramicPBR"
  | "jadeWaterPBR"
  | "amberWaterPBR"
  | "tealWaterPBR";

/** The textures every diorama draws its materials from. */
export type SharedSurfacePack = Readonly<Record<SharedTextureName, SurfaceTextureSet>>;

export interface StageSize {
  readonly width: number;
  readonly height: number;
}

/** The sparks of a snap: one velocity per particle of the geometry. */
export interface BurstEffect {
  readonly geometry: THREE.BufferGeometry;
  readonly material: THREE.PointsMaterial;
  readonly velocities: readonly THREE.Vector3[];
  readonly particleCount: number;
}

export type SocketRing = THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;

export interface InteractivePartSpecification {
  readonly stepNumber: number;
  readonly label: string;
  readonly group: THREE.Group;
  readonly assembledPosition: THREE.Vector3;
  readonly explodedPosition: THREE.Vector3;
  readonly socketRadius: number;
  readonly socketRing?: SocketRing;
}

export type PartRegistrar = (
  stepNumber: number,
  label: string,
  group: THREE.Group,
  assembledPosition: THREE.Vector3,
  explodedPosition: THREE.Vector3,
  socketRadius?: number
) => void;
