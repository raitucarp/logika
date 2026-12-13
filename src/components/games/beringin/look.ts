import type * as THREE from "three";
import type { Tree } from "./tree";

/**
 * The arrangement of one level for one canvas shape. Wide canvases keep the
 * papan right of the banyan; tall (portrait) canvases stack the banyan, the
 * seed tray and a wide, short papan under one another and stack crowded
 * labels in tiers, so every name stays large on a phone.
 */

/** Canvases narrower than this (width / height) are tall. */
export const TALL_ASPECT = 1.1;

/** Shares of a tall canvas taken by the HUD chips (top) and the two overlay buttons (bottom). */
export const tallBands = (heightPx: number) => ({ top: Math.max(0.22, 112 / heightPx), bottom: Math.max(0.11, 56 / heightPx) });

/** The reference phone canvas a tall plan is tuned for. */
export const PHONE = { w: 341, h: 512 };

/** Papan board and its rows, in the papan's own units (the whole board is scaled by the text scale). */
export interface PanelShape {
  w: number;
  h: number;
  base: number;
  /** Title centre above the board top (negative: inside the board). */
  titleY: number;
  /** Distance from the board top to the first line, and between lines. */
  lineTop: number;
  row: number;
  lines: number;
  /** Lowest button centre, the step between stacked buttons, and whether short buttons may share a row. */
  btnBase: number;
  btnStep: number;
  inRow: boolean;
}

export interface ClimbLook {
  dx: number;
  dy: number;
  nameY: number;
  /** Extra height of child i's name and chip in a row of n (crowded rows alternate). */
  lift: (i: number, n: number) => number;
  /** Height of a child's chip above its name, of the fog above the children's knots, and the fog's width. */
  chip: number;
  fog: number;
  fogWidth: number;
}

export interface TrayLook {
  at: (i: number) => THREE.Vector3;
  nameY: number;
  /** Names beside the pods (tall) instead of above them. */
  side: boolean;
  block: { x: number; z: number; w: number; d: number };
}

export interface ScreenBox {
  sx0: number;
  sx1: number;
  sy0: number;
  sy1: number;
}

export interface Plan {
  tall: boolean;
  /** Text scale of every in-world label (and of the papan). */
  ui: number;
  tree: Tree | null;
  pos: Record<string, THREE.Vector3>;
  addrAt: (addr: string) => THREE.Vector3;
  /** The "…" of a grown address: above it (deepest knots) or beside its third successor (ℕ*, `side`). */
  dotAt: (addr: string, side: boolean) => THREE.Vector3;
  /** Height of the name above a knot's bud, and of a pale bud's symbol. */
  nameY: (id: string) => number;
  /** The name tag shown on a knot or seed (tall plans drop titles). */
  shown: (id: string, text: string) => string;
  ghostY: (id: string) => number;
  /** Height of one label tier (a tag above a name, a chip above a child). */
  step: number;
  /** Height of a knot's tag (a branch number) above its bud. */
  tagY: (id: string) => number;
  /** The soil sign, from the mound. */
  signAt: THREE.Vector3;
  tray: TrayLook;
  climb: ClimbLook;
  panel: PanelShape;
  panelAt: THREE.Vector3;
  /** Card lines the papan shows while grafting. */
  roster: number;
  scenery: { x0: number; x1: number; z1: number; front: boolean };
  /** What the camera frames: site points (wide), or a ready screen box (tall). */
  points: THREE.Vector3[];
  box: ScreenBox | null;
}
