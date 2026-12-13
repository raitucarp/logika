import * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { IsoStage, TileCoord } from "../engine";

/**
 * Camera framing on a screen box. Wide canvases keep the HUD chips in the
 * top ~16% and fit the height; portrait canvases (where the stage widens the
 * view by 1.25 / aspect) leave the top 22% for the HUD chips and the bottom
 * 11% for the overlay buttons, and fit whichever side is tighter.
 */

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);
const HUD_SHARE = 0.16;
const MARGIN = 0.3;
export const PORTRAIT_ASPECT = 1.1;
const TOP = 0.22;
const BOTTOM = 0.11;
const WIDEN = 1.25;

interface ScreenPoint {
  sx: number;
  sy: number;
}

/** Screen offset of a world point for the true-isometric camera (x right, y up). */
export const toScreen = (p: THREE.Vector3): ScreenPoint => ({ sx: (p.x - p.z) / S2, sy: (2 * p.y - p.x - p.z) / S6 });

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
  roots.forEach((r) => r.updateMatrixWorld(true));
  const all = [...flatMap(flatMap(roots, shown), pointsOf), ...map(extra, toScreen)];
  return {
    sx0: min(map(all, "sx")) ?? -5,
    sx1: max(map(all, "sx")) ?? 5,
    sy0: min(map(all, "sy")) ?? -3,
    sy1: max(map(all, "sy")) ?? 3,
  };
}

export type ScreenBox = ReturnType<typeof screenBox>;

/** Camera target and the half height handed to `stage.setView` that frame `box` on a canvas of this aspect. */
export function viewFor(box: ScreenBox, aspect: number): { center: TileCoord; half: number } {
  const halfW = (box.sx1 - box.sx0) / 2 + MARGIN;
  const halfH = (box.sy1 - box.sy0) / 2 + MARGIN;
  const midX = (box.sx0 + box.sx1) / 2;
  if (aspect < PORTRAIT_ASPECT) {
    // Half height the camera ends up with, after the stage widens the view.
    const hh = Math.max(halfW / aspect, halfH / (1 - TOP - BOTTOM));
    return { center: groundAt(midX, (box.sy0 + box.sy1) / 2 + (TOP - BOTTOM) * hh), half: (hh * aspect) / WIDEN };
  }
  const height = (2 * halfH) / (1 - HUD_SHARE);
  const center = groundAt(midX, box.sy0 - MARGIN + height / 2);
  return { center, half: Math.max(height / 2, halfW / aspect) };
}

/**
 * Keeps the stage framed; call `fit()` every frame. It acts only when the
 * aspect changes, and asks `boxFor` for a new layout when the canvas turns
 * between portrait and landscape.
 */
export function createFramer(stage: IsoStage, boxFor: (portrait: boolean) => ScreenBox) {
  const seen = { aspect: 0, portrait: null as boolean | null, box: null as ScreenBox | null };
  const fit = () => {
    const aspect = stage.canvas.clientWidth / Math.max(1, stage.canvas.clientHeight);
    if (Math.abs(aspect - seen.aspect) < 0.01) return;
    seen.aspect = aspect;
    const portrait = aspect < PORTRAIT_ASPECT;
    const box = portrait === seen.portrait && seen.box ? seen.box : boxFor(portrait);
    Object.assign(seen, { portrait, box });
    const { center, half } = viewFor(box, aspect);
    stage.setView(center, half);
  };
  return { fit };
}
