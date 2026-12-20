import * as THREE from "three";
import type { Bit } from "./red-math";

export interface CannonRig {
  readonly cannonNumber: number;
  readonly flash: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  readonly puffs: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>[];
  readonly ring: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  readonly hit: THREE.Mesh;
  readonly muzzleY: number;
}

export interface LampRig {
  /** Row of the record (count = the diagonal row) and place n − 1. */
  readonly row: number;
  readonly column: number;
  readonly bit: Bit;
  readonly material: THREE.MeshStandardMaterial;
}

export interface BankRig {
  readonly cannons: CannonRig[];
  readonly lamps: LampRig[];
  lastShot: number;
  startAt: number;
}
