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
export const bandsFor = (width: number, height: number) =>
  width / height < PORTRAIT_ASPECT ? { top: width < NARROW ? 108 : 84, bottom: FOOT_PX } : { top: Math.round(0.16 * height), bottom: FOOT_PX };

export interface ScreenPoint {
  readonly sx: number;
  readonly sy: number;
}

export interface ScreenBox {
  readonly sx0: number;
  readonly sx1: number;
  readonly sy0: number;
  readonly sy1: number;
}

/** Screen offset of a world point (x right, y up). */
export const toScreen = ({ x, z, y }: THREE.Vector3): ScreenPoint => ({ sx: (x - z) / S2, sy: (2 * y - x - z) / S6 });

/** World vector that moves a point `dx` right and `dy` up on screen (without moving it in depth). */
export const screenOffset = (dx: number, dy: number) => new THREE.Vector3(dx / S2, (dy * S6) / 2, -dx / S2);

/** Ground point (y = 0) shown at a screen offset. */
export const groundAt = (sx: number, sy: number): TileCoord => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

/** Screen rectangle of a sprite (its world position and scale). */
export const spriteRect = (sprite: THREE.Sprite): ScreenPoint[] => {
  const point = toScreen(sprite.getWorldPosition(new THREE.Vector3()));
  const otherPoint = sprite.getWorldScale(new THREE.Vector3());
  return [
    { sx: point.sx - otherPoint.x / 2, sy: point.sy - otherPoint.y / 2 },
    { sx: point.sx + otherPoint.x / 2, sy: point.sy + otherPoint.y / 2 },
  ];
};

const boxCorners = (box: THREE.Box3) =>
  flatMap([box.min.x, box.max.x], (x) => flatMap([box.min.y, box.max.y], (y) => map([box.min.z, box.max.z], (z) => new THREE.Vector3(x, y, z))));

/** Corners of a mesh's own bounding box, placed in the world (tight for flat or turned meshes). */
const meshPoints = (mesh: THREE.Mesh) => {
  if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
  const box = mesh.geometry.boundingBox ?? new THREE.Box3();
  return map(boxCorners(box), (boxCorner) => toScreen(boxCorner.applyMatrix4(mesh.matrixWorld)));
};

const pointsOf = (node: THREE.Object3D): ScreenPoint[] => {
  if (node instanceof THREE.Sprite) return spriteRect(node);
  return node instanceof THREE.Mesh ? meshPoints(node) : [];
};

const shown = (node: THREE.Object3D): THREE.Object3D[] => (node.visible ? [node, ...flatMap(node.children, shown)] : []);

/** Screen box of everything visible under `roots` plus extra screen points. */
export function screenBox(roots: THREE.Object3D[], extra: ScreenPoint[] = []): ScreenBox {
  roots.forEach((root) => root.updateWorldMatrix(true, true));
  const all = [...flatMap(flatMap(roots, shown), pointsOf), ...extra];
  return {
    sx0: min(map(all, "sx")) ?? -5,
    sx1: max(map(all, "sx")) ?? 5,
    sy0: min(map(all, "sy")) ?? -3,
    sy1: max(map(all, "sy")) ?? 3,
  };
}

export const unionBox = ({ sx0, sx1, sy0, sy1 }: ScreenBox, otherBox: ScreenBox): ScreenBox => ({
  sx0: Math.min(sx0, otherBox.sx0),
  sx1: Math.max(sx1, otherBox.sx1),
  sy0: Math.min(sy0, otherBox.sy0),
  sy1: Math.max(sy1, otherBox.sy1),
});

/**
 * View on `box` for a `w` × `h` canvas: the camera target, the half height
 * for `stage.setView`, the pixels per screen unit, and the screen rectangle
 * the canvas really shows (`hh` above and below `mid`, `hh × aspect` across).
 */
export function viewFor(box: ScreenBox, width: number, height: number) {
  const { sx1, sx0, sy1, sy0 } = box;
  const { top, bottom } = bandsFor(width, height);
  const aspect = width / height;
  const ppu = Math.min(width / (sx1 - sx0 + 2 * MARGIN), (height - top - bottom) / (sy1 - sy0 + 2 * MARGIN));
  const hh = height / (2 * ppu);
  const mid = { sx: (sx0 + sx1) / 2, sy: (sy0 + sy1) / 2 + (top - bottom) / (2 * ppu) };
  const widen = aspect < PORTRAIT_ASPECT ? WIDEN / aspect : 1;
  return { center: groundAt(mid.sx, mid.sy), half: hh / widen, hh, mid, ppu };
}

export type View = ReturnType<typeof viewFor>;

/**
 * Calls `arrange(width, height)` whenever the canvas size changes (checked
 * every frame), so turning a phone or resizing a window re-lays the hall.
 */
export function createFramer(stage: IsoStage, arrange: (width: number, height: number) => void) {
  const { canvas } = stage;
  const seen = { w: 0, h: 0 };
  const fit = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width < 1 || height < 1 || (Math.abs(width - seen.w) < 1 && Math.abs(height - seen.h) < 1)) return;
    Object.assign(seen, { w: width, h: height });
    arrange(width, height);
  };
  return { fit };
}
