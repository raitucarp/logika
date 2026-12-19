import * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage, TileCoord } from "../engine";

/**
 * Camera framing on a screen box. Wide canvases keep the HUD chips in the
 * top ~16% and fit the height; portrait canvases (where the stage widens the
 * view by 1.25 / aspect) leave room in CSS px for the HUD (two rows on
 * phones, one on tablets) and the overlay buttons, and fit whichever side is
 * tighter.
 */

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);
const HUD_SHARE = 0.16;
const MARGIN = 0.3;
const PORTRAIT_ASPECT = 1.1;
/** Portrait bands in CSS px: the HUD wraps to two rows on canvases narrower than PHONE. */
const BANDS = { phoneTop: 108, tabletTop: 84, bottom: 52, phone: 500 };
const WIDEN = 1.25;

interface ScreenPoint {
  readonly sx: number;
  readonly sy: number;
}

/** Screen offset of a world point for the true-isometric camera (x right, y up). */
export const toScreen = ({ x, z, y }: THREE.Vector3): ScreenPoint => ({ sx: (x - z) / S2, sy: (2 * y - x - z) / S6 });

/**
 * Pulls a point toward the camera without moving it on screen, so a sign
 * drawn on top is also the first thing a click ray meets.
 */
export const towardCamera = (point: THREE.Vector3, d = 4) => point.addScaledVector(new THREE.Vector3(1, 1, 1).normalize(), d);

/** World step along the ground that moves a point `s` units to the right on screen. */
export const screenRight = (s: number) => new THREE.Vector3(s / S2, 0, -s / S2);

/** Ground point (y = 0) shown at a screen offset; also the ground step that moves a point by that offset. */
export const groundAt = (sx: number, sy: number) => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

const boxCorners = (box: THREE.Box3) =>
  flatMap([box.min.x, box.max.x], (x) => flatMap([box.min.y, box.max.y], (y) => map([box.min.z, box.max.z], (z) => new THREE.Vector3(x, y, z))));

/** Screen points covering one object: a sprite's rectangle or a mesh's world bounding box. */
const pointsOf = (node: THREE.Object3D): ScreenPoint[] => {
  if (node instanceof THREE.Sprite) {
    const point = toScreen(node.getWorldPosition(new THREE.Vector3()));
    const otherPoint = node.getWorldScale(new THREE.Vector3());
    return [
      { sx: point.sx - otherPoint.x / 2, sy: point.sy - otherPoint.y / 2 },
      { sx: point.sx + otherPoint.x / 2, sy: point.sy + otherPoint.y / 2 },
    ];
  }
  return node instanceof THREE.Mesh ? map(boxCorners(new THREE.Box3().setFromObject(node)), toScreen) : [];
};

/** The object and its visible descendants (skipping hit volumes flagged `noFrame`). */
const shown = (node: THREE.Object3D): THREE.Object3D[] => (node.visible && !node.userData.noFrame ? [node, ...flatMap(node.children, shown)] : []);

/** Screen box of everything visible under `roots` plus extra world points. */
export function screenBox(roots: THREE.Object3D[], extra: THREE.Vector3[] = []) {
  roots.forEach((root) => root.updateWorldMatrix(true, true));
  const all = [...flatMap(flatMap(roots, shown), pointsOf), ...map(extra, toScreen)];
  return {
    sx0: min(map(all, "sx")) ?? -5,
    sx1: max(map(all, "sx")) ?? 5,
    sy0: min(map(all, "sy")) ?? -3,
    sy1: max(map(all, "sy")) ?? 3,
  };
}

export type ScreenBox = ReturnType<typeof screenBox>;

/** Screen box reaching `side` left and right of a world point, `below` under and `above` over it. */
export function boxAround(point: THREE.Vector3, side: number, below: number, above: number): ScreenBox {
  const otherPoint = toScreen(point);
  return { sx0: otherPoint.sx - side, sx1: otherPoint.sx + side, sy0: otherPoint.sy - below, sy1: otherPoint.sy + above };
}

/** Which layout a w × h canvas (CSS px) gets: portrait phones, portrait tablets, or wide. */
export type CanvasKind = "phone" | "tablet" | "wide";
export const canvasKind = (width: number, height: number): CanvasKind => match(width)
  .when(() => width / height >= PORTRAIT_ASPECT, () => "wide" as const)
  .when(() => width < BANDS.phone, () => "phone" as const)
  .otherwise(() => "tablet" as const);

/** Camera target and the half height handed to `stage.setView` that frame `box` on a w × h canvas (CSS px). */
export function viewFor(box: ScreenBox, width: number, h: number): { center: TileCoord; half: number } {
  const { sx1, sx0, sy1, sy0 } = box;
  const aspect = width / h;
  const halfW = (sx1 - sx0) / 2 + MARGIN;
  const halfH = (sy1 - sy0) / 2 + MARGIN;
  const midX = (sx0 + sx1) / 2;
  if (aspect < PORTRAIT_ASPECT) {
    const top = (width < BANDS.phone ? BANDS.phoneTop : BANDS.tabletTop) / h;
    const bottom = BANDS.bottom / h;
    // Half height the camera ends up with, after the stage widens the view.
    const hh = Math.max(halfW / aspect, halfH / (1 - top - bottom));
    return { center: groundAt(midX, (sy0 + sy1) / 2 + (top - bottom) * hh), half: (hh * aspect) / WIDEN };
  }
  const height = (2 * halfH) / (1 - HUD_SHARE);
  const center = groundAt(midX, sy0 - MARGIN + height / 2);
  return { center, half: Math.max(height / 2, halfW / aspect) };
}

interface SeenState {
  w: number;
  h: number;
  kind: CanvasKind | null;
  box: ScreenBox | null;
}

/**
 * Keeps the stage framed; call `fit()` every frame. It acts only when the
 * canvas size changes, and asks `boxFor` for a new layout when the canvas turns
 * between layouts (see `canvasKind`).
 */
export function createFramer(stage: IsoStage, boxFor: (kind: CanvasKind) => ScreenBox) {
  const { canvas, setView } = stage;
  const seen: SeenState = { w: 0, h: 0, kind: null, box: null };
  const fit = () => {
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    if (width === seen.w && height === seen.h) return;
    Object.assign(seen, { w: width, h: height });
    const kind = canvasKind(width, height);
    const box = kind === seen.kind && seen.box ? seen.box : boxFor(kind);
    Object.assign(seen, { kind, box });
    const { center, half } = viewFor(box, width, height);
    setView(center, half);
  };
  return { fit };
}
