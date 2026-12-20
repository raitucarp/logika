import * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { IsometricStage, TileCoordinate } from "../engine";
import { pointsOf, ScreenPoint, SQUARE_ROOT_OF_SIX, SQUARE_ROOT_OF_TWO } from "./frame-points";
export const PORTRAIT_ASPECT = 1.1;
const WIDEN = 1.25;
export const MARGIN = 0.25;
/** Below this canvas width the title and the HUD chips wrap to two rows each. */
const NARROW = 500;
const FOOT_PIXELS = 52;

/** Free bands (CSS px) at the top and bottom of a canvas. */
export const bandsFor = (width: number, height: number) =>
  width / height < PORTRAIT_ASPECT
    ? { top: width < NARROW ? 108 : 84, bottom: FOOT_PIXELS }
    : { top: Math.round(0.16 * height), bottom: FOOT_PIXELS };

export interface ScreenBox {
  readonly screenX0: number;
  readonly screenX1: number;
  readonly screenY0: number;
  readonly screenY1: number;
}

/** World vector that moves a point `dx` right and `dy` up on screen (without moving it in depth). */
export const screenOffset = (deltaX: number, deltaY: number) =>
  new THREE.Vector3(deltaX / SQUARE_ROOT_OF_TWO, (deltaY * SQUARE_ROOT_OF_SIX) / 2, -deltaX / SQUARE_ROOT_OF_TWO);

/** Ground point (y = 0) shown at a screen offset. */
export const groundAt = (screenX: number, screenY: number): TileCoordinate => ({
  x: (SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
  z: (-SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
});

const shown = (node: THREE.Object3D): THREE.Object3D[] =>
  node.visible ? [node, ...flatMap(node.children, shown)] : [];

const updateWorldMatrixForScreenBox = (root: THREE.Object3D) => root.updateWorldMatrix(true, true);

/** Screen box of everything visible under `roots` plus extra screen points. */
export function screenBox(roots: THREE.Object3D[], extra: ScreenPoint[] = []): ScreenBox {
  roots.forEach(updateWorldMatrixForScreenBox);
  const all = [...flatMap(flatMap(roots, shown), pointsOf), ...extra];
  return {
    screenX0: min(map(all, "screenX")) ?? -5,
    screenX1: max(map(all, "screenX")) ?? 5,
    screenY0: min(map(all, "screenY")) ?? -3,
    screenY1: max(map(all, "screenY")) ?? 3,
  };
}

export const unionBox = ({ screenX0, screenX1, screenY0, screenY1 }: ScreenBox, otherBox: ScreenBox): ScreenBox => ({
  screenX0: Math.min(screenX0, otherBox.screenX0),
  screenX1: Math.max(screenX1, otherBox.screenX1),
  screenY0: Math.min(screenY0, otherBox.screenY0),
  screenY1: Math.max(screenY1, otherBox.screenY1),
});

/**
 * View on `box` for a `w` × `h` canvas: the camera target, the half height
 * for `stage.setView`, the pixels per screen unit, and the screen rectangle
 * the canvas really shows (`hh` above and below `mid`, `hh × aspect` across).
 */
export function viewFor(box: ScreenBox, width: number, height: number) {
  const { screenX1, screenX0, screenY1, screenY0 } = box;
  const { top, bottom } = bandsFor(width, height);
  const aspect = width / height;
  const ppu = Math.min(
    width / (screenX1 - screenX0 + 2 * MARGIN),
    (height - top - bottom) / (screenY1 - screenY0 + 2 * MARGIN)
  );
  const halfHeight = height / (2 * ppu);
  const mid = { screenX: (screenX0 + screenX1) / 2, screenY: (screenY0 + screenY1) / 2 + (top - bottom) / (2 * ppu) };
  const widen = aspect < PORTRAIT_ASPECT ? WIDEN / aspect : 1;
  return { center: groundAt(mid.screenX, mid.screenY), half: halfHeight / widen, halfHeight, mid, ppu };
}

export type View = ReturnType<typeof viewFor>;

type ArrangeFunction = (width: number, height: number) => void;

/**
 * Calls `arrange(width, height)` whenever the canvas size changes (checked
 * every frame), so turning a phone or resizing a window re-lays the hall.
 */
export function createFramer(stage: IsometricStage, arrange: ArrangeFunction) {
  const { canvas } = stage;
  const seen = { width: 0, height: 0 };
  const fit = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width < 1 || height < 1 || (Math.abs(width - seen.width) < 1 && Math.abs(height - seen.height) < 1)) return;
    Object.assign(seen, { width, height });
    arrange(width, height);
  };
  return { fit };
}
