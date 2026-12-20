import * as THREE from "three";

export interface BoardState {
  ui: number;
  isShown: boolean;
  screenX: number;
  screenY: number;
  key: string;
  rows: THREE.Sprite[][];
  backdrop: THREE.Sprite | null;
  width: number;
  height: number;
}
