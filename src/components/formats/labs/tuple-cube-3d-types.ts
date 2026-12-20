import * as THREE from "three";

export interface ListNodeObjectsInput {
  mesh: THREE.Mesh<THREE.SphereGeometry, THREE.MeshPhysicalMaterial>;
  sprite: THREE.Sprite;
}

export interface TupleCube3DProps {
  readonly words: string[][];
  readonly alphabet: string[];
  readonly activeKey: string;
  readonly hint: string;
  readonly inspectPrefix: string;
  readonly onSelect: (key: string) => void;
}
