import * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { IsometricStage, TileCoordinate } from "../engine";
import { boxCorners, SQUARE_ROOT_OF_TWO } from "./frame-helpers";
import { BANDS, canvasKind, CanvasKind, PORTRAIT_ASPECT } from "./frame-canvas";
const SQUARE_ROOT_OF_SIX = Math.sqrt(6);
const HUD_SHARE = 0.16;
const MARGIN = 0.3;
const WIDEN = 1.25;

interface ScreenPoint {
  readonly screenX: number;
  readonly screenY: number;
}

/** Screen offset of a world point for the true-isometric camera (x right, y up). */
export const toScreen = ({ x, z, y }: THREE.Vector3): ScreenPoint => ({
  screenX: (x - z) / SQUARE_ROOT_OF_TWO,
  screenY: (2 * y - x - z) / SQUARE_ROOT_OF_SIX,
});

/**
 * Pulls a point toward the camera without moving it on screen, so a sign
 * drawn on top is also the first thing a click ray meets.
 */
export const towardCamera = (point: THREE.Vector3, distance = 4) =>
  point.addScaledVector(new THREE.Vector3(1, 1, 1).normalize(), distance);

/** World step along the ground that moves a point `s` units to the right on screen. */
export const screenRight = (offset: number) =>
  new THREE.Vector3(offset / SQUARE_ROOT_OF_TWO, 0, -offset / SQUARE_ROOT_OF_TWO);

/** Ground point (y = 0) shown at a screen offset; also the ground step that moves a point by that offset. */
export const groundAt = (screenX: number, screenY: number) => ({
  x: (SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
  z: (-SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
});

/** Screen points covering one object: a sprite's rectangle or a mesh's world bounding box. */
const pointsOf = (node: THREE.Object3D): ScreenPoint[] => {
  if (node instanceof THREE.Sprite) {
    const point = toScreen(node.getWorldPosition(new THREE.Vector3()));
    const otherPoint = node.getWorldScale(new THREE.Vector3());
    return [
      { screenX: point.screenX - otherPoint.x / 2, screenY: point.screenY - otherPoint.y / 2 },
      { screenX: point.screenX + otherPoint.x / 2, screenY: point.screenY + otherPoint.y / 2 },
    ];
  }
  return node instanceof THREE.Mesh ? map(boxCorners(new THREE.Box3().setFromObject(node)), toScreen) : [];
};

/** The object and its visible descendants (skipping hit volumes flagged `noFrame`). */
const shown = (node: THREE.Object3D): THREE.Object3D[] =>
  node.visible && !node.userData.noFrame ? [node, ...flatMap(node.children, shown)] : [];

const updateWorldMatrixForScreenBox = (root: THREE.Object3D) => root.updateWorldMatrix(true, true);

/** Screen box of everything visible under `roots` plus extra world points. */
export function screenBox(roots: THREE.Object3D[], extra: THREE.Vector3[] = []) {
  roots.forEach(updateWorldMatrixForScreenBox);
  const all = [...flatMap(flatMap(roots, shown), pointsOf), ...map(extra, toScreen)];
  return {
    screenX0: min(map(all, "screenX")) ?? -5,
    screenX1: max(map(all, "screenX")) ?? 5,
    screenY0: min(map(all, "screenY")) ?? -3,
    screenY1: max(map(all, "screenY")) ?? 3,
  };
}

export type ScreenBox = ReturnType<typeof screenBox>;

/** Screen box reaching `side` left and right of a world point, `below` under and `above` over it. */
export function boxAround(point: THREE.Vector3, side: number, below: number, above: number): ScreenBox {
  const otherPoint = toScreen(point);
  return {
    screenX0: otherPoint.screenX - side,
    screenX1: otherPoint.screenX + side,
    screenY0: otherPoint.screenY - below,
    screenY1: otherPoint.screenY + above,
  };
}

/** Camera target and the half height handed to `stage.setView` that frame `box` on a w × h canvas (CSS px). */
export function viewFor(box: ScreenBox, width: number, canvasHeight: number): { center: TileCoordinate; half: number } {
  const { screenX1, screenX0, screenY1, screenY0 } = box;
  const aspect = width / canvasHeight;
  const halfWidth = (screenX1 - screenX0) / 2 + MARGIN;
  const halfHeight = (screenY1 - screenY0) / 2 + MARGIN;
  const midX = (screenX0 + screenX1) / 2;
  if (aspect < PORTRAIT_ASPECT) {
    const top = (width < BANDS.phone ? BANDS.phoneTop : BANDS.tabletTop) / canvasHeight;
    const bottom = BANDS.bottom / canvasHeight;
    // Half height the camera ends up with, after the stage widens the view.
    const otherHalfHeight = Math.max(halfWidth / aspect, halfHeight / (1 - top - bottom));
    return {
      center: groundAt(midX, (screenY0 + screenY1) / 2 + (top - bottom) * otherHalfHeight),
      half: (otherHalfHeight * aspect) / WIDEN,
    };
  }
  const height = (2 * halfHeight) / (1 - HUD_SHARE);
  const center = groundAt(midX, screenY0 - MARGIN + height / 2);
  return { center, half: Math.max(height / 2, halfWidth / aspect) };
}

interface SeenState {
  width: number;
  height: number;
  kind: CanvasKind | null;
  box: ScreenBox | null;
}

type BoxForFunction = (kind: CanvasKind) => ScreenBox;

/**
 * Keeps the stage framed; call `fit()` every frame. It acts only when the
 * canvas size changes, and asks `boxFor` for a new layout when the canvas turns
 * between layouts (see `canvasKind`).
 */
export function createFramer(stage: IsometricStage, boxFor: BoxForFunction) {
  const { canvas, setView } = stage;
  const seen: SeenState = { width: 0, height: 0, kind: null, box: null };
  const fit = () => {
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    if (width === seen.width && height === seen.height) return;
    Object.assign(seen, { width, height });
    const kind = canvasKind(width, height);
    const box = kind === seen.kind && seen.box ? seen.box : boxFor(kind);
    Object.assign(seen, { kind, box });
    const { center, half } = viewFor(box, width, height);
    setView(center, half);
  };
  return { fit };
}
