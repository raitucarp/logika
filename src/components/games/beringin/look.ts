import type * as THREE from "three";
import { match } from "ts-pattern";
import type { Prop } from "./backdrop";
import type { Tree } from "./tree";
import { constant } from "lodash-es";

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

const whenWideCanvas = () => "wide" as const;
const whenPhoneCanvas = () => "phone" as const;
const otherwiseTabletCanvas = () => "tablet" as const;

export const shapeOf = (width: number, height: number, tallUntil = TALL_ASPECT): Shape =>
  match(width)
    .when(constant(width / height >= tallUntil), whenWideCanvas)
    .when(constant(width < 500), whenPhoneCanvas)
    .otherwise(otherwiseTabletCanvas);

/** Shares of the canvas taken by the HUD chips (top) and the overlay buttons (bottom), from their pixel sizes. */
export const bandsOf = (width: number, height: number) => {
  const whenWideTopBand = () => Math.max(96, 0.16 * height);
  const top = match(width)
    .when(constant(width / height >= TALL_ASPECT), whenWideTopBand)
    .when(constant(width < 500), constant(110))
    .otherwise(constant(86));
  return { top: top / height, bottom: 54 / height };
};

/** The canvas each shape is planned on, the letter size (CSS px) that is plenty there, and the least pixels per world unit (bud size). */
export const REFERENCE: Record<Shape, { width: number; height: number; pixels: number; unitPixels: number }> = {
  phone: { width: 341, height: 512, pixels: 13, unitPixels: 22 },
  tablet: { width: 709, height: 887, pixels: 16, unitPixels: 34 },
  wide: { width: 960, height: 600, pixels: 13, unitPixels: 30 },
};

/** Papan board and its rows, in the papan's own units (the whole board is scaled by the text scale). */
export interface PanelShape {
  readonly width: number;
  readonly height: number;
  readonly base: number;
  /** Title centre above the board top (negative: inside the board). */
  readonly titleY: number;
  /** Distance from the board top to the first line, and between lines. */
  readonly lineTop: number;
  readonly row: number;
  readonly lines: number;
  /** Lowest button centre, the step between stacked buttons, and whether short buttons may share a row. */
  readonly buttonBase: number;
  readonly buttonStep: number;
  readonly isInRow: boolean;
}

export interface ClimbLook {
  readonly deltaX: number;
  readonly deltaY: number;
  readonly nameY: number;
  /** Extra height of child i's name and chip in a row of n (crowded rows alternate). */
  readonly lift: (index: number, kidCount: number) => number;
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
  readonly block: { readonly x: number; readonly z: number; readonly width: number; readonly depth: number };
}

export interface ScreenBox {
  readonly screenX0: number;
  readonly screenX1: number;
  readonly screenY0: number;
  readonly screenY1: number;
}

export interface Plan {
  /** Text scale of every in-world label (and of the papan). */
  readonly ui: number;
  readonly tree: Tree | null;
  readonly positions: Record<string, THREE.Vector3>;
  readonly addressAt: (address: string) => THREE.Vector3;
  /** The "…" of a grown address: above it (deepest knots) or beside its third successor (ℕ*, `side`). */
  readonly dotAt: (address: string, isSide: boolean) => THREE.Vector3;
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
