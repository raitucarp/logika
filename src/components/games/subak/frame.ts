import * as THREE from "three";
import { clamp, flatMap, map, max, min, range, reduce } from "lodash-es";
import type { IsoStage } from "../engine";

/**
 * Screen-space helpers for the true-isometric camera and the camera framing:
 * the playable items and their panel are framed between the HUD band at the
 * top and the overlay buttons at the bottom, on every canvas shape.
 */

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);
/** Canvases narrower than this are phones: the title and the HUD chips wrap to two rows each there. */
const PHONE_BELOW = 500;
/** Tablet portrait: the HUD fits on one row each for title and chips. */
const TABLET_HUD_PX = 84;
/** The "Peta babak" / "Ulangi babak" buttons along the bottom. */
const FOOT_PX = 52;
const MARGIN = 0.2;
/** Below this width/height ratio the stage widens its view and the portrait layout takes over. */
export const PORTRAIT_BELOW = 1.1;

export interface ScreenPoint {
  sx: number;
  sy: number;
}

export interface ScreenBox {
  sx0: number;
  sx1: number;
  sy0: number;
  sy1: number;
}

/** Screen offset of a world point (x right, y up). */
export const toScreen = (p: THREE.Vector3): ScreenPoint => ({ sx: (p.x - p.z) / S2, sy: (2 * p.y - p.x - p.z) / S6 });

/** World point at height `y` shown at a screen offset (with `y = 0` also the world shift for a screen shift). */
export const fromScreen = (sx: number, sy: number, y: number) =>
  new THREE.Vector3((S2 * sx + 2 * y - S6 * sy) / 2, y, (2 * y - S6 * sy - S2 * sx) / 2);

/** Two screen corners of a `w × h` camera-facing rectangle centred on a world point. */
export const spriteRect = (center: THREE.Vector3, w: number, h: number): ScreenPoint[] => {
  const c = toScreen(center);
  return [
    { sx: c.sx - w / 2, sy: c.sy - h / 2 },
    { sx: c.sx + w / 2, sy: c.sy + h / 2 },
  ];
};

const boxCorners = (box: THREE.Box3) =>
  flatMap([box.min.x, box.max.x], (x) => flatMap([box.min.y, box.max.y], (y) => map([box.min.z, box.max.z], (z) => new THREE.Vector3(x, y, z))));

const pointsOf = (o: THREE.Object3D): ScreenPoint[] => {
  if (o instanceof THREE.Sprite) {
    const s = o.getWorldScale(new THREE.Vector3());
    return spriteRect(o.getWorldPosition(new THREE.Vector3()), s.x, s.y);
  }
  return o instanceof THREE.Mesh ? map(boxCorners(new THREE.Box3().setFromObject(o)), toScreen) : [];
};

const shown = (o: THREE.Object3D): THREE.Object3D[] => (o.visible ? [o, ...flatMap(o.children, shown)] : []);

/** Screen points covering every visible sprite and mesh under `roots`. */
export function screenPoints(roots: THREE.Object3D[]) {
  roots.forEach((r) => r.updateMatrixWorld(true));
  return flatMap(flatMap(roots, shown), pointsOf);
}

export const boxOf = (points: ScreenPoint[]): ScreenBox => ({
  sx0: min(map(points, "sx")) ?? -5,
  sx1: max(map(points, "sx")) ?? 5,
  sy0: min(map(points, "sy")) ?? -3,
  sy1: max(map(points, "sy")) ?? 3,
});

interface Bands {
  top: number;
  bottom: number;
}

/** Shares of the canvas height kept free for the HUD (top) and the overlay buttons (bottom). */
const bandsOf = (w: number, h: number): Bands =>
  w / h >= PORTRAIT_BELOW
    ? { top: 0.16, bottom: FOOT_PX / h }
    : w < PHONE_BELOW
      ? { top: 0.22, bottom: 0.11 }
      : { top: TABLET_HUD_PX / h, bottom: FOOT_PX / h };

/** Font size (CSS px) of the in-world text for a canvas: 13 px on phones up to 17 px on large screens. */
const fontPx = (w: number, h: number) => clamp(Math.min(w, h) / 42, 13, 17);

/** Stage half-height (world units) that shows `box` inside the free band. */
const halfFor = (box: ScreenBox, aspect: number, bands: Bands) => {
  const halfW = (box.sx1 - box.sx0) / 2 + MARGIN;
  const halfH = (box.sy1 - box.sy0 + 2 * MARGIN) / (1 - bands.top - bands.bottom) / 2;
  return Math.max(halfH, halfW / aspect);
};

/**
 * Keeps the camera framed; call `fit()` every frame, it only acts when the
 * canvas size changes. `relayout(wide, text)` arranges the diorama with text
 * `text` world units tall and returns the box to frame; the text size is
 * solved from the canvas pixels in a few rounds (the box depends on it).
 */
export function createFramer(stage: IsoStage, relayout: (wide: boolean, text: number) => ScreenBox) {
  const seen = { w: 0, h: 0 };
  const fit = () => {
    const w = stage.canvas.clientWidth;
    const h = stage.canvas.clientHeight;
    if (w < 1 || h < 1 || (w === seen.w && h === seen.h)) return;
    Object.assign(seen, { w, h });
    const aspect = w / h;
    const wide = aspect >= PORTRAIT_BELOW;
    const bands = bandsOf(w, h);
    const solve = (text: number) => {
      const box = relayout(wide, text);
      return { box, half: halfFor(box, aspect, bands) };
    };
    // Sprite height = 1.5 × font size; pixels per world unit = h / (2 · half).
    const { box, half } = reduce(range(3), (last) => solve((1.5 * fontPx(w, h) * 2 * last.half) / h), solve(0.4));
    // Centre the box in the band between the HUD and the overlay buttons.
    const sy = (box.sy0 + box.sy1) / 2 - half * (bands.bottom - bands.top);
    const ground = fromScreen((box.sx0 + box.sx1) / 2, sy, 0);
    // The stage widens portrait views by 1.25 / aspect; hand it the half-height that undoes this.
    stage.setView({ x: ground.x, z: ground.z }, wide ? half : (half * aspect) / 1.25);
  };
  return { fit };
}
