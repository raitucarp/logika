import * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { IsoStage, TileCoord } from "../engine";

/**
 * Screen-space helpers for the true-isometric camera and the camera framing.
 * Wide canvases keep the classic view of the terraces; portrait canvases
 * frame the playable items and the panel under them, leaving the top band
 * for the HUD chips and the bottom band for the overlay buttons.
 */

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);
/** Portrait only: the title and the HUD chips wrap to two rows each there. */
const HUD_SHARE = 0.22;
/** Portrait only: the band under the "Peta babak" / "Ulangi babak" buttons. */
const FOOT_SHARE = 0.11;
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

interface LandscapeView {
  center: TileCoord;
  half: number;
}

/**
 * Keeps the camera framed; call `fit()` every frame, it only acts when the
 * canvas aspect changes. Crossing between wide and portrait calls `relayout`,
 * which rearranges the diorama and returns the box to frame on portrait.
 */
export function createFramer(stage: IsoStage, landscape: LandscapeView, relayout: (portrait: boolean) => ScreenBox) {
  const seen = { aspect: 0, portrait: null as boolean | null, box: null as ScreenBox | null };
  const fit = () => {
    const w = stage.canvas.clientWidth;
    const h = stage.canvas.clientHeight;
    if (w < 1 || h < 1 || Math.abs(w / h - seen.aspect) < 0.01) return;
    const aspect = w / h;
    const portrait = aspect < PORTRAIT_BELOW;
    seen.aspect = aspect;
    const box = portrait === seen.portrait && seen.box ? seen.box : relayout(portrait);
    Object.assign(seen, { portrait, box });
    if (!portrait) return stage.setView(landscape.center, landscape.half);
    const halfW = (box.sx1 - box.sx0) / 2 + MARGIN;
    const halfH = (box.sy1 - box.sy0 + 2 * MARGIN) / (1 - HUD_SHARE - FOOT_SHARE) / 2;
    const half = Math.max(halfH, halfW / aspect);
    // Centre the box in the band between the HUD and the overlay buttons.
    const sy = (box.sy0 + box.sy1) / 2 - half * (FOOT_SHARE - HUD_SHARE);
    const ground = fromScreen((box.sx0 + box.sx1) / 2, sy, 0);
    // The stage widens portrait views by 1.25 / aspect; hand it the half-height that undoes this.
    stage.setView({ x: ground.x, z: ground.z }, (half * aspect) / 1.25);
  };
  return { fit };
}
