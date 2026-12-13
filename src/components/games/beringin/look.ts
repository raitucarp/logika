import type * as THREE from "three";
import type { Prop } from "./backdrop";
import type { Tree } from "./tree";

/**
 * The arrangement of one level for one canvas shape. Wide canvases stand the
 * papan right of the banyan; tall (portrait) canvases stack the banyan, the
 * seed tray and a wide, short papan under one another. Crowded labels stack
 * in tiers, so every name stays large.
 */

/** Canvases narrower than this (width / height) are tall. */
export const TALL_ASPECT = 1.1;

/** Phones and tablets held upright get the tall arrangement, every other canvas the wide one. */
export type Shape = "phone" | "tablet" | "wide";

export const shapeOf = (w: number, h: number, tallUntil = TALL_ASPECT): Shape =>
  w / h >= tallUntil ? "wide" : w < 500 ? "phone" : "tablet";

/** Shares of the canvas taken by the HUD chips (top) and the overlay buttons (bottom), from their pixel sizes. */
export const bandsOf = (w: number, h: number) => {
  const top = w / h >= TALL_ASPECT ? Math.max(96, 0.16 * h) : w < 500 ? 110 : 86;
  return { top: top / h, bottom: 54 / h };
};

/** The canvas each shape is planned on, the letter size (CSS px) that is plenty there, and the least pixels per world unit (bud size). */
export const REFERENCE: Record<Shape, { w: number; h: number; px: number; k: number }> = {
  phone: { w: 341, h: 512, px: 13, k: 22 },
  tablet: { w: 709, h: 887, px: 16, k: 34 },
  wide: { w: 960, h: 600, px: 13, k: 30 },
};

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
  /** The yard (site x range, front edge) and the backdrop houses and trees standing whole in the frame. */
  scenery: { x0: number; x1: number; z1: number; props: Prop[] };
  /** What the camera frames. */
  box: ScreenBox;
}
