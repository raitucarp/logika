import * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { IsoStage } from "../engine";
import { groundAt, toScreen } from "./layout";

/**
 * Camera framing: every playable piece and sign of the village (plus the room
 * the ropes and the board need; the hillside backdrop is skipped and may be
 * cropped) must fit the canvas, with the top ~16% left free for the HUD
 * chips (on portrait phones the top 22% for the HUD and the bottom 11% for
 * the level buttons). Wide canvases fit the height, portrait ones the width.
 */

/** Canvases narrower than this are portrait phones (the stage widens their view). */
export const PORTRAIT = 1.1;
/** Shares of the canvas height kept free: HUD chips on top, the level buttons at the bottom on phones. */
const WIDE_BANDS = { top: 0.16, bottom: 0, margin: 0.18 };
const PHONE_BANDS = { top: 0.22, bottom: 0.11, margin: 0.1 };

interface ScreenPoint {
  sx: number;
  sy: number;
}

const boxCorners = (box: THREE.Box3) =>
  flatMap([box.min.x, box.max.x], (x) => flatMap([box.min.y, box.max.y], (y) => map([box.min.z, box.max.z], (z) => new THREE.Vector3(x, y, z))));

/** Corners of a mesh's own bounding box carried into the world (tight for rotated meshes). */
const ownCorners = (o: THREE.Mesh) => {
  if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
  return map(boxCorners(o.geometry.boundingBox ?? new THREE.Box3()), (p) => p.applyMatrix4(o.matrixWorld));
};

/** Screen points covering one object: a sprite's rectangle or a mesh's bounding box (world-aligned, or its own when `tight`). */
const pointsOf = (o: THREE.Object3D, tight: boolean): ScreenPoint[] => {
  if (o instanceof THREE.Sprite) {
    const c = toScreen(o.getWorldPosition(new THREE.Vector3()));
    const s = o.getWorldScale(new THREE.Vector3());
    return [
      { sx: c.sx - s.x / 2, sy: c.sy - s.y / 2 },
      { sx: c.sx + s.x / 2, sy: c.sy + s.y / 2 },
    ];
  }
  if (!(o instanceof THREE.Mesh)) return [];
  return map(tight ? ownCorners(o) : boxCorners(new THREE.Box3().setFromObject(o)), toScreen);
};

/** The object and its visible descendants (skipping hit volumes flagged `noFrame`). */
const shown = (o: THREE.Object3D): THREE.Object3D[] => (o.visible && !o.userData.noFrame ? [o, ...flatMap(o.children, shown)] : []);

export interface ScreenBox {
  sx0: number;
  sx1: number;
  sy0: number;
  sy1: number;
}

/** Screen box of everything visible under `root` plus extra world points. */
export function screenBox(root: THREE.Object3D, extra: THREE.Vector3[], tight = false): ScreenBox {
  root.updateMatrixWorld(true);
  const all = [...flatMap(shown(root), (o) => pointsOf(o, tight)), ...map(extra, toScreen)];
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

/** Keeps the stage framed on `box`; call `fit()` every frame (it only acts when the aspect changes). */
export function createFramer(stage: IsoStage, box: ScreenBox) {
  const middle = (box.sy0 + box.sy1) / 2;
  const seen = { aspect: 0 };
  const fit = () => {
    const aspect = stage.canvas.clientWidth / Math.max(1, stage.canvas.clientHeight);
    if (Math.abs(aspect - seen.aspect) < 0.01) return;
    seen.aspect = aspect;
    const portrait = aspect < PORTRAIT;
    const band = portrait ? PHONE_BANDS : WIDE_BANDS;
    const halfW = (box.sx1 - box.sx0) / 2 + band.margin;
    const halfH = (box.sy1 - box.sy0 + 2 * band.margin) / (1 - band.top - band.bottom) / 2;
    // Visible half-height; the stage widens portrait views by 1.25 / aspect, so hand it the matching half.
    const visible = Math.max(halfH, halfW / aspect);
    const half = portrait ? (visible * aspect) / 1.25 : visible;
    // Centre the content in the part of the view between the HUD band and the bottom buttons.
    const ground = groundAt((box.sx0 + box.sx1) / 2, middle + visible * (band.top - band.bottom));
    stage.setView({ x: ground.x, z: ground.z }, half);
  };
  return { fit };
}
