import * as THREE from "three";

export interface RefreshPadInput {
  cell: THREE.Group;
  sign: THREE.Sprite;
  material: THREE.MeshStandardMaterial;
  text: string;
  look: string;
}

export interface Line {
  sprite: THREE.Sprite;
  text: string;
}

export interface SetMaterialEmissiveIntensityInput {
  material: THREE.MeshStandardMaterial;
  look: string;
}
