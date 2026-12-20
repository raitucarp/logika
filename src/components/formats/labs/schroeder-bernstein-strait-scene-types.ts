import * as THREE from "three";

export type Side = "ternate" | "tidore";

export interface CreateIslandLabelInput {
  text: string;
  at: THREE.Vector3;
}
