import * as THREE from "three";
import { flatMap, map, max, min, range } from "lodash-es";
import type { TileCoord } from "../engine/types";
import type { PathGeo } from "./path";
import type { Spec } from "./types";

/**
 * Screen geometry of the true-isometric camera and the framing. Screen units:
 * x to the right, y up, one world unit per unit. Every canvas frames only the
 * playable island (path from the shore on, pads, their signs) and the shop
 * (the pier, or the cards under the island on portrait canvases), between the
 * HUD band at the top and the overlay buttons at the bottom.
 */

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);
export const PORTRAIT_ASPECT = 1.1;
/** The stage widens portrait views by this factor over the aspect. */
const WIDEN = 1.25;
const MARGIN = 0.25;
/** Below this canvas width the HUD title and chips wrap to two rows each. */
const NARROW = 500;

export interface Bands {
  readonly top: number;
  readonly bottom: number;
}

/** CSS px kept free for the HUD (top) and the "Peta babak" / "Ulangi babak" buttons (bottom). */
export const bandsFor = (width: number, height: number): Bands => {
  if (width / height >= PORTRAIT_ASPECT) return { top: 0.16 * height, bottom: 52 };
  return width < NARROW ? { top: 0.22 * height, bottom: 0.11 * height } : { top: 92, bottom: 56 };
};

export interface ScreenBox {
  readonly sx0: number;
  readonly sx1: number;
  readonly sy0: number;
  readonly sy1: number;
}

export const toScreen = ({ x, z, y }: THREE.Vector3) => ({ sx: (x - z) / S2, sy: (2 * y - x - z) / S6 });

/** World point at height `y` shown at a screen offset. */
export const fromScreen = (sx: number, sy: number, y: number) =>
  new THREE.Vector3((S2 * sx + 2 * y - S6 * sy) / 2, y, (2 * y - S6 * sy - S2 * sx) / 2);

/** Screen rise of a world height (a sprite of screen height h is h / LIFT world units tall). */
export const LIFT = 2 / S6;

const boxOf = (points: { readonly sx: number; readonly sy: number }[]): ScreenBox => ({
  sx0: min(map(points, "sx")) ?? -5,
  sx1: max(map(points, "sx")) ?? 5,
  sy0: min(map(points, "sy")) ?? -3,
  sy1: max(map(points, "sy")) ?? 3,
});

export const unionBox = (boxes: ScreenBox[]) =>
  boxOf(flatMap(boxes, ({ sx0, sy0, sx1, sy1 }) => [{ sx: sx0, sy: sy0 }, { sx: sx1, sy: sy1 }]));

/** Every vertex of a mesh in world space (exact even for turned meshes, unlike a world bounding box). */
const vertices = (mesh: THREE.Mesh) => {
  const pos = mesh.geometry.getAttribute("position");
  return map(range(pos.count), (index) => new THREE.Vector3().fromBufferAttribute(pos, index).applyMatrix4(mesh.matrixWorld));
};

/** Screen box of the visible meshes and sprites under `roots`. */
export function screenBox(roots: THREE.Object3D[]): ScreenBox {
  roots.forEach((root) => root.updateMatrixWorld(true));
  const shown = (node: THREE.Object3D): THREE.Object3D[] => (node.visible ? [node, ...flatMap(node.children, shown)] : []);
  const pointsOf = (node: THREE.Object3D) => {
    if (node instanceof THREE.Sprite) {
      const c = toScreen(node.getWorldPosition(new THREE.Vector3()));
      const point = node.getWorldScale(new THREE.Vector3());
      return [{ sx: c.sx - point.x / 2, sy: c.sy - point.y / 2 }, { sx: c.sx + point.x / 2, sy: c.sy + point.y / 2 }];
    }
    return node instanceof THREE.Mesh ? map(vertices(node), toScreen) : [];
  };
  return boxOf(flatMap(flatMap(roots, shown), pointsOf));
}

/** A wanderer's label: centre height and world height (see `makeUnitModel`). */
const UNIT_TOP = 0.86;
const UNIT_H = 0.4;
/** Glyph width in em and the padding of a text sprite (see `makeTextSprite`); a stream shows 6 beads and "…". */
const EM = 0.62;
const PAD_EM = 0.9;
const STREAM_CHARS = 7;

/** Half the screen width of the level's longest wanderer label at text multiplier `k`. */
const labelHalfWidth = ({ waves }: Spec, k: number) => {
  const chars = max(flatMap(waves, (wave) => map(wave.units, (unit) => (wave.kind === "stream" ? STREAM_CHARS : [...unit].length)))) ?? 1;
  return (UNIT_H * k * (chars * EM + PAD_EM)) / 1.5 / 2;
};
/** The path's run through the open sea from the cave is cropped up to here; wanderers there show no label yet. */
export const SEA_EDGE = -1;

/**
 * Where the playable island shows: every path tile (with a wanderer's label
 * above it) and every pad with its sign (`signs`, screen boxes), for text
 * multiplier `k`. Palms, the board's rim and the open sea may be cropped.
 */
export function islandBox(spec: Spec, path: PathGeo, k: number, signs: ScreenBox[]): ScreenBox {
  const at = (x: number, y: number, z: number) => toScreen(new THREE.Vector3(x, y, z));
  const half = labelHalfWidth(spec, k);
  const labelAt = (x: number, z: number) => {
    const c = at(x, UNIT_TOP + (UNIT_H / 2) * (k - 1), z);
    return [{ sx: c.sx - half, sy: c.sy + (UNIT_H * k) / 2 }, { sx: c.sx + half, sy: c.sy + (UNIT_H * k) / 2 }];
  };
  const foot = (x: number, z: number) => flatMap([-0.45, 0.45], (dx) => map([-0.45, 0.45], (dz) => at(x + dx, 0, z + dz)));
  const tiles = path.tiles.filter(({ x }) => x >= SEA_EDGE);
  const pads = map(spec.pads, ([x, z]) => ({ x, z }));
  const ground = boxOf([...flatMap([...tiles, ...pads], ({ x, z }) => foot(x, z)), ...flatMap(tiles, ({ x, z }) => labelAt(x, z))]);
  return unionBox([ground, ...signs]);
}

/**
 * Camera target and the half height for `stage.setView` that frame `box`
 * between the bands of a `w` × `h` canvas; `perUnit` is the CSS px per world unit.
 */
export function viewFor(box: ScreenBox, width: number, height: number): { center: TileCoord; half: number; perUnit: number } {
  const { sx1, sx0, sy1, sy0 } = box;
  const bands = bandsFor(width, height);
  const usable = height - bands.top - bands.bottom;
  const perUnit = Math.min(width / (sx1 - sx0 + 2 * MARGIN), usable / (sy1 - sy0 + 2 * MARGIN));
  const shift = (bands.top + usable / 2 - height / 2) / perUnit;
  const point = fromScreen((sx0 + sx1) / 2, (sy0 + sy1) / 2 + shift, 0);
  // The half height the camera must show; the stage widens portrait views by 1.25 / aspect on its own.
  const span = height / (2 * perUnit);
  const aspect = width / height;
  return { center: { x: point.x, z: point.z }, half: aspect < PORTRAIT_ASPECT ? (span * aspect) / WIDEN : span, perUnit };
}
