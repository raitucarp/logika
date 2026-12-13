import * as THREE from "three";
import { flatMap, map, max, min, range } from "lodash-es";
import type { TileCoord } from "../engine/types";
import type { PathGeo } from "./path";
import type { Spec } from "./types";

/**
 * Screen geometry of the true-isometric camera and the portrait framing.
 * Screen units: x to the right, y up, one world unit per unit. Wide canvases
 * keep the original view; portrait canvases frame only the playable island
 * (path from the shore on, pads, their signs) and the build cards under it,
 * leaving the top 22%
 * for the HUD chips and the bottom 11% for the overlay buttons.
 */

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);
export const PORTRAIT_ASPECT = 1.1;
/** The stage widens portrait views by this factor over the aspect. */
const WIDEN = 1.25;
const TOP = 0.22;
const BOTTOM = 0.11;
const MARGIN = 0.25;
export const LANDSCAPE_VIEW = { center: { x: 4.9, z: 3.5 }, half: 5.9 };

export interface ScreenBox {
  sx0: number;
  sx1: number;
  sy0: number;
  sy1: number;
}

export const toScreen = (p: THREE.Vector3) => ({ sx: (p.x - p.z) / S2, sy: (2 * p.y - p.x - p.z) / S6 });

/** World point at height `y` shown at a screen offset. */
export const fromScreen = (sx: number, sy: number, y: number) =>
  new THREE.Vector3((S2 * sx + 2 * y - S6 * sy) / 2, y, (2 * y - S6 * sy - S2 * sx) / 2);

/** Screen rise of a world height (a sprite of screen height h is h / LIFT world units tall). */
export const LIFT = 2 / S6;

const boxOf = (points: { sx: number; sy: number }[]): ScreenBox => ({
  sx0: min(map(points, "sx")) ?? -5,
  sx1: max(map(points, "sx")) ?? 5,
  sy0: min(map(points, "sy")) ?? -3,
  sy1: max(map(points, "sy")) ?? 3,
});

export const unionBox = (boxes: ScreenBox[]) =>
  boxOf(flatMap(boxes, (b) => [{ sx: b.sx0, sy: b.sy0 }, { sx: b.sx1, sy: b.sy1 }]));

/** Every vertex of a mesh in world space (exact even for turned meshes, unlike a world bounding box). */
const vertices = (mesh: THREE.Mesh) => {
  const pos = mesh.geometry.getAttribute("position");
  return map(range(pos.count), (i) => new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld));
};

/** Screen box of the visible meshes and sprites under `roots`. */
export function screenBox(roots: THREE.Object3D[]): ScreenBox {
  roots.forEach((r) => r.updateMatrixWorld(true));
  const shown = (o: THREE.Object3D): THREE.Object3D[] => (o.visible ? [o, ...flatMap(o.children, shown)] : []);
  const pointsOf = (o: THREE.Object3D) => {
    if (o instanceof THREE.Sprite) {
      const c = toScreen(o.getWorldPosition(new THREE.Vector3()));
      const s = o.getWorldScale(new THREE.Vector3());
      return [{ sx: c.sx - s.x / 2, sy: c.sy - s.y / 2 }, { sx: c.sx + s.x / 2, sy: c.sy + s.y / 2 }];
    }
    return o instanceof THREE.Mesh ? map(vertices(o), toScreen) : [];
  };
  return boxOf(flatMap(flatMap(roots, shown), pointsOf));
}

/** A wanderer's label: centre height and world height (see `makeUnitModel`). */
const UNIT_TOP = 0.86;
const UNIT_H = 0.4;
const UNIT_HALF_W = 0.5;
/** The path's run through the open sea from the cave is cropped up to here. */
const SEA_EDGE = -1;

/**
 * Where the playable island shows: every path tile (with a wanderer's label
 * above it) and every pad with its sign (`signs`, screen boxes), for text
 * multiplier `k`. Palms, the board's rim and the open sea may be cropped.
 */
export function islandBox(spec: Spec, path: PathGeo, k: number, signs: ScreenBox[]): ScreenBox {
  const at = (x: number, y: number, z: number) => toScreen(new THREE.Vector3(x, y, z));
  const labelAt = (x: number, z: number) => {
    const c = at(x, UNIT_TOP + (UNIT_H / 2) * (k - 1), z);
    return [{ sx: c.sx - UNIT_HALF_W * k, sy: c.sy + (UNIT_H * k) / 2 }, { sx: c.sx + UNIT_HALF_W * k, sy: c.sy + (UNIT_H * k) / 2 }];
  };
  const foot = (x: number, z: number) => flatMap([-0.45, 0.45], (dx) => map([-0.45, 0.45], (dz) => at(x + dx, 0, z + dz)));
  const tiles = path.tiles.filter((t) => t.x >= SEA_EDGE);
  const pads = map(spec.pads, ([x, z]) => ({ x, z }));
  const ground = boxOf([...flatMap([...tiles, ...pads], (t) => foot(t.x, t.z)), ...flatMap(tiles, (t) => labelAt(t.x, t.z))]);
  return unionBox([ground, ...signs]);
}

/**
 * Camera target and the half height for `stage.setView` that frame `box` on a
 * portrait canvas; `span` is the half height the camera ends up showing.
 */
export function portraitView(box: ScreenBox, aspect: number): { center: TileCoord; half: number; span: number } {
  const halfW = (box.sx1 - box.sx0) / 2 + MARGIN;
  const halfH = (box.sy1 - box.sy0) / 2 + MARGIN;
  // Half height the camera ends up with, after the stage widens the view.
  const hh = Math.max(halfW / aspect, halfH / (1 - TOP - BOTTOM));
  const c = fromScreen((box.sx0 + box.sx1) / 2, (box.sy0 + box.sy1) / 2 + (TOP - BOTTOM) * hh, 0);
  return { center: { x: c.x, z: c.z }, half: (hh * aspect) / WIDEN, span: hh };
}
