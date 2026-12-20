import * as THREE from "three";
import { makeThread, type ThreadLook } from "./threads";

export interface ScalePegSpotResult {
  x: number;
  z: number;
}

export type Thread = ReturnType<typeof makeThread>;

export interface SetMarkVisibleInput {
  mark: THREE.Mesh<THREE.RingGeometry, THREE.ShaderMaterial>;
  id: string;
}

export interface LightPegInput {
  id: string;
  glow: THREE.Mesh<THREE.RingGeometry, THREE.ShaderMaterial>;
  capMaterial: THREE.MeshStandardMaterial;
}

export interface SetPositionYInput {
  cap: THREE.Mesh<THREE.ConeGeometry, THREE.MeshStandardMaterial>;
  glow: THREE.Mesh<THREE.RingGeometry, THREE.ShaderMaterial>;
}

/**
 * A pine peg board with gorga trim: carved prow pegs with their names, the
 * threads strung between them, rings for the pegs of the set A and a gold
 * glow for the pegs lit by Menyorot. Used full size for the workbench and
 * scaled down for the order card.
 */
export const PINE = "#d9b98a";

export const WOOD = "#8a5a36";

export interface PegboardOptions {
  readonly scale: number;
  /** Pegs and threads answer the pointer (workbench). */
  readonly isInteractive: boolean;
  readonly labelSize: number;
  /** Every other name of a row board stands behind its peg (crowded small boards). */
  readonly isStagger?: boolean;
}

export interface ThreadItem {
  readonly key: string;
  readonly look: ThreadLook;
}

export interface StrandState {
  group: THREE.Group;
  key: string;
  materials: THREE.MeshStandardMaterial[];
}
