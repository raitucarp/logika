import type * as THREE from "three";
import { match } from "ts-pattern";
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

export const shapeOf = (width: number, height: number, tallUntil = TALL_ASPECT): Shape =>
  match(width)
    .when(() => width / height >= tallUntil, () => "wide" as const)
    .when(() => width < 500, () => "phone" as const)
    .otherwise(() => "tablet" as const);

/** Shares of the canvas taken by the HUD chips (top) and the overlay buttons (bottom), from their pixel sizes. */
export const bandsOf = (width: number, height: number) => {
  const top = match(width)
    .when(() => width / height >= TALL_ASPECT, () => Math.max(96, 0.16 * height))
    .when(() => width < 500, () => 110)
    .otherwise(() => 86);
  return { top: top / height, bottom: 54 / height };
};

/** The canvas each shape is planned on, the letter size (CSS px) that is plenty there, and the least pixels per world unit (bud size). */
export const REFERENCE: Record<Shape, { w: number; h: number; px: number; k: number }> = {
  phone: { w: 341, h: 512, px: 13, k: 22 },
  tablet: { w: 709, h: 887, px: 16, k: 34 },
  wide: { w: 960, h: 600, px: 13, k: 30 },
};

/** Papan board and its rows, in the papan's own units (the whole board is scaled by the text scale). */
export interface PanelShape {
  readonly w: number;
  readonly h: number;
  readonly base: number;
  /** Title centre above the board top (negative: inside the board). */
  readonly titleY: number;
  /** Distance from the board top to the first line, and between lines. */
  readonly lineTop: number;
  readonly row: number;
  readonly lines: number;
  /** Lowest button centre, the step between stacked buttons, and whether short buttons may share a row. */
  readonly btnBase: number;
  readonly btnStep: number;
  readonly isInRow: boolean;
}

export interface ClimbLook {
  readonly dx: number;
  readonly dy: number;
  readonly nameY: number;
  /** Extra height of child i's name and chip in a row of n (crowded rows alternate). */
  readonly lift: (index: number, n: number) => number;
  /** Height of a child's chip above its name, of the fog above the children's knots, and the fog's width. */
  readonly chip: number;
  readonly fog: number;
  readonly fogWidth: number;
}

export interface TrayLook {
  readonly at: (index: number) => THREE.Vector3;
  readonly nameY: number;
  /** Names beside the pods (tall) instead of above them. */
  readonly isSide: boolean;
  readonly block: { readonly x: number; readonly z: number; readonly w: number; readonly d: number };
}

export interface ScreenBox {
  readonly sx0: number;
  readonly sx1: number;
  readonly sy0: number;
  readonly sy1: number;
}

export interface Plan {
  /** Text scale of every in-world label (and of the papan). */
  readonly ui: number;
  readonly tree: Tree | null;
  readonly pos: Record<string, THREE.Vector3>;
  readonly addrAt: (addr: string) => THREE.Vector3;
  /** The "…" of a grown address: above it (deepest knots) or beside its third successor (ℕ*, `side`). */
  readonly dotAt: (addr: string, isSide: boolean) => THREE.Vector3;
  /** Height of the name above a knot's bud, and of a pale bud's symbol. */
  readonly nameY: (id: string) => number;
  /** The name tag shown on a knot or seed (tall plans drop titles). */
  readonly shown: (id: string, text: string) => string;
  readonly ghostY: (id: string) => number;
  /** Height of one label tier (a tag above a name, a chip above a child). */
  readonly step: number;
  /** Height of a knot's tag (a branch number) above its bud. */
  readonly tagY: (id: string) => number;
  /** The soil sign, from the mound. */
  readonly signAt: THREE.Vector3;
  readonly tray: TrayLook;
  readonly climb: ClimbLook;
  readonly panel: PanelShape;
  readonly panelAt: THREE.Vector3;
  /** Card lines the papan shows while grafting. */
  readonly roster: number;
  /** The yard (site x range, front edge) and the backdrop houses and trees standing whole in the frame. */
  readonly scenery: { readonly x0: number; readonly x1: number; readonly z1: number; readonly props: Prop[] };
  /** What the camera frames. */
  readonly box: ScreenBox;
}
