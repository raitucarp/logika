import * as THREE from "three";
import { type Prop } from "./types";

export type Index = 0 | 1 | 5 | 2 | 3 | 4 | 6;

export interface BoardHeld {
  sprites: THREE.Sprite[];
  key: string;
  rows: Partial<Record<Prop, THREE.Sprite>>;
  hover: Prop | null;
}
