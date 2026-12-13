import * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { IsoStage, TileCoord } from "../engine";

/**
 * Screen-space helpers for the true-isometric camera and the framing. The
 * view keeps bands free (in CSS px): the title and HUD chips at the top
 * (two rows each on phones, one on tablets, ~16% on wide canvases) and the
 * "Peta babak" / "Ulangi babak" buttons at the bottom. The stage widens
 * portrait views by 1.25 / aspect itself, so the half height handed to it
 * is divided by that.
 */

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);
export const PORTRAIT_ASPECT = 1.1;
const WIDEN = 1.25;
export const MARGIN = 0.25;
/** Below this canvas width the title and the HUD chips wrap to two rows each. */
const NARROW = 500;
const FOOT_PX = 52;

/** Free bands (CSS px) at the top and bottom of a canvas. */
export const bandsFor = (w: number, h: number) =>
  w / h < PORTRAIT_ASPECT ? { top: w < NARROW ? 108 : 84, bottom: FOOT_PX } : { top: Math.round(0.16 * h), bottom: FOOT_PX };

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

/** World vector that moves a point `dx` right and `dy` up on screen (without moving it in depth). */
export const screenOffset = (dx: number, dy: number) => new THREE.Vector3(dx / S2, (dy * S6) / 2, -dx / S2);

/** Ground point (y = 0) shown at a screen offset. */
export const groundAt = (sx: number, sy: number): TileCoord => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

/** Screen rectangle of a sprite (its world position and scale). */
export const spriteRect = (s: THREE.Sprite): ScreenPoint[] => {
  const c = toScreen(s.getWorldPosition(new THREE.Vector3()));
  const k = s.getWorldScale(new THREE.Vector3());
  return [
    { sx: c.sx - k.x / 2, sy: c.sy - k.y / 2 },
    { sx: c.sx + k.x / 2, sy: c.sy + k.y / 2 },
  ];
};

const boxCorners = (box: THREE.Box3) =>
  flatMap([box.min.x, box.max.x], (x) => flatMap([box.min.y, box.max.y], (y) => map([box.min.z, box.max.z], (z) => new THREE.Vector3(x, y, z))));

/** Corners of a mesh's own bounding box, placed in the world (tight for flat or turned meshes). */
const meshPoints = (m: THREE.Mesh) => {
  if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
  const box = m.geometry.boundingBox ?? new THREE.Box3();
  return map(boxCorners(box), (p) => toScreen(p.applyMatrix4(m.matrixWorld)));
};

const pointsOf = (o: THREE.Object3D): ScreenPoint[] => (o instanceof THREE.Sprite ? spriteRect(o) : o instanceof THREE.Mesh ? meshPoints(o) : []);

const shown = (o: THREE.Object3D): THREE.Object3D[] => (o.visible ? [o, ...flatMap(o.children, shown)] : []);

/** Screen box of everything visible under `roots` plus extra screen points. */
export function screenBox(roots: THREE.Object3D[], extra: ScreenPoint[] = []): ScreenBox {
  roots.forEach((r) => r.updateWorldMatrix(true, true));
  const all = [...flatMap(flatMap(roots, shown), pointsOf), ...extra];
  return {
    sx0: min(map(all, "sx")) ?? -5,
    sx1: max(map(all, "sx")) ?? 5,
    sy0: min(map(all, "sy")) ?? -3,
    sy1: max(map(all, "sy")) ?? 3,
  };
}

export const unionBox = (a: ScreenBox, b: ScreenBox): ScreenBox => ({
  sx0: Math.min(a.sx0, b.sx0),
  sx1: Math.max(a.sx1, b.sx1),
  sy0: Math.min(a.sy0, b.sy0),
  sy1: Math.max(a.sy1, b.sy1),
});

/**
 * View on `box` for a `w` × `h` canvas: the camera target, the half height
 * for `stage.setView`, the pixels per screen unit, and the screen rectangle
 * the canvas really shows (`hh` above and below `mid`, `hh × aspect` across).
 */
export function viewFor(box: ScreenBox, w: number, h: number) {
  const { top, bottom } = bandsFor(w, h);
  const aspect = w / h;
  const ppu = Math.min(w / (box.sx1 - box.sx0 + 2 * MARGIN), (h - top - bottom) / (box.sy1 - box.sy0 + 2 * MARGIN));
  const hh = h / (2 * ppu);
  const mid = { sx: (box.sx0 + box.sx1) / 2, sy: (box.sy0 + box.sy1) / 2 + (top - bottom) / (2 * ppu) };
  const widen = aspect < PORTRAIT_ASPECT ? WIDEN / aspect : 1;
  return { center: groundAt(mid.sx, mid.sy), half: hh / widen, hh, mid, ppu };
}

export type View = ReturnType<typeof viewFor>;

/**
 * Calls `arrange(width, height)` whenever the canvas size changes (checked
 * every frame), so turning a phone or resizing a window re-lays the hall.
 */
export function createFramer(stage: IsoStage, arrange: (width: number, height: number) => void) {
  const seen = { w: 0, h: 0 };
  const fit = () => {
    const w = stage.canvas.clientWidth;
    const h = stage.canvas.clientHeight;
    if (w < 1 || h < 1 || (Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1)) return;
    Object.assign(seen, { w, h });
    arrange(w, h);
  };
  return { fit };
}
