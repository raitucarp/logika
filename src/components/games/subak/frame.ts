import * as THREE from "three";
import { clamp, flatMap, map, max, min, range, reduce } from "lodash-es";
import { match } from "ts-pattern";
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

/** World point at height `y` shown at a screen offset (with `y = 0` also the world shift for a screen shift). */
export const fromScreen = (sx: number, sy: number, y: number) =>
  new THREE.Vector3((S2 * sx + 2 * y - S6 * sy) / 2, y, (2 * y - S6 * sy - S2 * sx) / 2);

/** Two screen corners of a `w × h` camera-facing rectangle centred on a world point. */
export const spriteRect = (center: THREE.Vector3, width: number, height: number): ScreenPoint[] => {
  const point = toScreen(center);
  return [
    { sx: point.sx - width / 2, sy: point.sy - height / 2 },
    { sx: point.sx + width / 2, sy: point.sy + height / 2 },
  ];
};

const boxCorners = (box: THREE.Box3) =>
  flatMap([box.min.x, box.max.x], (x) => flatMap([box.min.y, box.max.y], (y) => map([box.min.z, box.max.z], (z) => new THREE.Vector3(x, y, z))));

const pointsOf = (node: THREE.Object3D): ScreenPoint[] => {
  if (node instanceof THREE.Sprite) {
    const point = node.getWorldScale(new THREE.Vector3());
    return spriteRect(node.getWorldPosition(new THREE.Vector3()), point.x, point.y);
  }
  return node instanceof THREE.Mesh ? map(boxCorners(new THREE.Box3().setFromObject(node)), toScreen) : [];
};

const shown = (node: THREE.Object3D): THREE.Object3D[] => (node.visible ? [node, ...flatMap(node.children, shown)] : []);

/** Screen points covering every visible sprite and mesh under `roots`. */
export function screenPoints(roots: THREE.Object3D[]) {
  roots.forEach((root) => root.updateMatrixWorld(true));
  return flatMap(flatMap(roots, shown), pointsOf);
}

export const boxOf = (points: ScreenPoint[]): ScreenBox => ({
  sx0: min(map(points, "sx")) ?? -5,
  sx1: max(map(points, "sx")) ?? 5,
  sy0: min(map(points, "sy")) ?? -3,
  sy1: max(map(points, "sy")) ?? 3,
});

interface Bands {
  readonly top: number;
  readonly bottom: number;
}

/** Shares of the canvas height kept free for the HUD (top) and the overlay buttons (bottom). */
const bandsOf = (width: number, height: number): Bands =>
  match(width)
    .when(() => width / height >= PORTRAIT_BELOW, () => ({ top: 0.16, bottom: FOOT_PX / height }))
    .when(() => width < PHONE_BELOW, () => ({ top: 0.22, bottom: 0.11 }))
    .otherwise(() => ({ top: TABLET_HUD_PX / height, bottom: FOOT_PX / height }));

/** Font size (CSS px) of the in-world text for a canvas: 13 px on phones up to 17 px on large screens. */
const fontPx = (width: number, height: number) => clamp(Math.min(width, height) / 42, 13, 17);

/** Stage half-height (world units) that shows `box` inside the free band. */
const halfFor = ({ sx1, sx0, sy1, sy0 }: ScreenBox, aspect: number, { top, bottom }: Bands) => {
  const halfW = (sx1 - sx0) / 2 + MARGIN;
  const halfH = (sy1 - sy0 + 2 * MARGIN) / (1 - top - bottom) / 2;
  return Math.max(halfH, halfW / aspect);
};

/**
 * Keeps the camera framed; call `fit()` every frame, it only acts when the
 * canvas size changes. `relayout(wide, text)` arranges the diorama with text
 * `text` world units tall and returns the box to frame; the text size is
 * solved from the canvas pixels in a few rounds (the box depends on it).
 */
export function createFramer(stage: IsoStage, relayout: (isWide: boolean, text: number) => ScreenBox) {
  const { canvas, setView } = stage;
  const seen = { w: 0, h: 0 };
  const fit = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width < 1 || height < 1 || (width === seen.w && height === seen.h)) return;
    Object.assign(seen, { w: width, h: height });
    const aspect = width / height;
    const isWide = aspect >= PORTRAIT_BELOW;
    const bands = bandsOf(width, height);
    const solve = (text: number) => {
      const box = relayout(isWide, text);
      return { box, half: halfFor(box, aspect, bands) };
    };
    // Sprite height = 1.5 × font size; pixels per world unit = h / (2 · half).
    const { box, half } = reduce(range(3), ({ half }) => solve((1.5 * fontPx(width, height) * 2 * half) / height), solve(0.4));
    // Centre the box in the band between the HUD and the overlay buttons.
    const sy = (box.sy0 + box.sy1) / 2 - half * (bands.bottom - bands.top);
    const ground = fromScreen((box.sx0 + box.sx1) / 2, sy, 0);
    // The stage widens portrait views by 1.25 / aspect; hand it the half-height that undoes this.
    setView({ x: ground.x, z: ground.z }, isWide ? half : (half * aspect) / 1.25);
  };
  return { fit };
}
