import type { Coding, Pair } from "./types";
import type * as THREE from "three";
import type { makeTrayToken } from "./tokens";

export interface WhenUnpackBoxInput {
  from: Coding;
  pair: Pair;
}

export interface WhenSortInput {
  box: string[][];
}

export interface WhenUnpackTagInput {
  from: Coding;
}

export interface ToggleTileGroupInput {
  group: THREE.Group;
}

export type TrayToken = ReturnType<typeof makeTrayToken>;

export interface Tile {
  home: THREE.Vector3;
  group: THREE.Group;
}
