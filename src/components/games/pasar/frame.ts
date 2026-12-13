import * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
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
  sx: number;
  sy: number;
}

/** Screen offset of a world point for the true-isometric camera (x right, y up). */
export const toScreen = (p: THREE.Vector3): ScreenPoint => ({ sx: (p.x - p.z) / S2, sy: (2 * p.y - p.x - p.z) / S6 });

/**
 * Pulls a point toward the camera without moving it on screen, so a sign
 * drawn on top is also the first thing a click ray meets.
 */
export const towardCamera = (v: THREE.Vector3, d = 4) => v.addScaledVector(new THREE.Vector3(1, 1, 1).normalize(), d);

/** World step along the ground that moves a point `s` units to the right on screen. */
export const screenRight = (s: number) => new THREE.Vector3(s / S2, 0, -s / S2);

/** Ground point (y = 0) shown at a screen offset; also the ground step that moves a point by that offset. */
export const groundAt = (sx: number, sy: number) => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

const boxCorners = (box: THREE.Box3) =>
  flatMap([box.min.x, box.max.x], (x) => flatMap([box.min.y, box.max.y], (y) => map([box.min.z, box.max.z], (z) => new THREE.Vector3(x, y, z))));

/** Screen points covering one object: a sprite's rectangle or a mesh's world bounding box. */
const pointsOf = (o: THREE.Object3D): ScreenPoint[] => {
  if (o instanceof THREE.Sprite) {
    const c = toScreen(o.getWorldPosition(new THREE.Vector3()));
    const s = o.getWorldScale(new THREE.Vector3());
    return [
      { sx: c.sx - s.x / 2, sy: c.sy - s.y / 2 },
      { sx: c.sx + s.x / 2, sy: c.sy + s.y / 2 },
    ];
  }
  return o instanceof THREE.Mesh ? map(boxCorners(new THREE.Box3().setFromObject(o)), toScreen) : [];
};

/** The object and its visible descendants (skipping hit volumes flagged `noFrame`). */
const shown = (o: THREE.Object3D): THREE.Object3D[] => (o.visible && !o.userData.noFrame ? [o, ...flatMap(o.children, shown)] : []);

/** Screen box of everything visible under `roots` plus extra world points. */
export function screenBox(roots: THREE.Object3D[], extra: THREE.Vector3[] = []) {
  roots.forEach((r) => r.updateWorldMatrix(true, true));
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
export function boxAround(p: THREE.Vector3, side: number, below: number, above: number): ScreenBox {
  const c = toScreen(p);
  return { sx0: c.sx - side, sx1: c.sx + side, sy0: c.sy - below, sy1: c.sy + above };
}

/** Which layout a w × h canvas (CSS px) gets: portrait phones, portrait tablets, or wide. */
export type CanvasKind = "phone" | "tablet" | "wide";
export const canvasKind = (w: number, h: number): CanvasKind => (w / h >= PORTRAIT_ASPECT ? "wide" : w < BANDS.phone ? "phone" : "tablet");

/** Camera target and the half height handed to `stage.setView` that frame `box` on a w × h canvas (CSS px). */
export function viewFor(box: ScreenBox, w: number, h: number): { center: TileCoord; half: number } {
  const aspect = w / h;
  const halfW = (box.sx1 - box.sx0) / 2 + MARGIN;
  const halfH = (box.sy1 - box.sy0) / 2 + MARGIN;
  const midX = (box.sx0 + box.sx1) / 2;
  if (aspect < PORTRAIT_ASPECT) {
    const top = (w < BANDS.phone ? BANDS.phoneTop : BANDS.tabletTop) / h;
    const bottom = BANDS.bottom / h;
    // Half height the camera ends up with, after the stage widens the view.
    const hh = Math.max(halfW / aspect, halfH / (1 - top - bottom));
    return { center: groundAt(midX, (box.sy0 + box.sy1) / 2 + (top - bottom) * hh), half: (hh * aspect) / WIDEN };
  }
  const height = (2 * halfH) / (1 - HUD_SHARE);
  const center = groundAt(midX, box.sy0 - MARGIN + height / 2);
  return { center, half: Math.max(height / 2, halfW / aspect) };
}

/**
 * Keeps the stage framed; call `fit()` every frame. It acts only when the
 * canvas size changes, and asks `boxFor` for a new layout when the canvas turns
 * between layouts (see `canvasKind`).
 */
export function createFramer(stage: IsoStage, boxFor: (kind: CanvasKind) => ScreenBox) {
  const seen = { w: 0, h: 0, kind: null as CanvasKind | null, box: null as ScreenBox | null };
  const fit = () => {
    const w = Math.max(1, stage.canvas.clientWidth);
    const h = Math.max(1, stage.canvas.clientHeight);
    if (w === seen.w && h === seen.h) return;
    Object.assign(seen, { w, h });
    const kind = canvasKind(w, h);
    const box = kind === seen.kind && seen.box ? seen.box : boxFor(kind);
    Object.assign(seen, { kind, box });
    const { center, half } = viewFor(box, w, h);
    stage.setView(center, half);
  };
  return { fit };
}
