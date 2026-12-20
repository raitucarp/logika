import * as THREE from "three";

export interface RescaleSignsInput {
  setUi: ((ui: number) => void) | ((ui: number) => void);
}

/** World height per screen unit upwards. */
export const UPW = Math.sqrt(6) / 2;

/**
 * How the boards show: on tall canvases one sheet at a time below the sea
 * (ledger pages of at most `pageRows` rows, then the orders), with `perRow`
 * lane pairs a row.
 */
export interface BoardMode {
  isTall: boolean;
  perRow: number;
  pageRows: number;
}

export interface HoverTagState {
  sprite: THREE.Sprite | null;
  key: string;
}

export const createTop = ({ position, scale }: THREE.Sprite) => position.y + (scale.y / 2) * UPW;
