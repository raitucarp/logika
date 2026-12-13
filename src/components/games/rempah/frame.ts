import * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { IsoStage } from "../engine";

/**
 * Camera framing on the playable items only (harbours, their signs and the
 * two panels; scenery may be cropped), with the top ~16% left free for the
 * HUD chips. Wide canvases fit
 * the height, portrait canvases (the stage widens the view there) fit the
 * width. `refit` takes a new box when the boards change size.
 */

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);
const HUD_SHARE = 0.16;
/** Portrait only: the bottom band under the "Peta babak" / "Ulangi babak" buttons. */
const FOOT_SHARE = 0.11;
/** Portrait only: the title and the HUD chips wrap to two rows each there. */
const HUD_SHARE_TALL = 0.22;
const MARGIN = 0.2;

interface ScreenPoint {
  sx: number;
  sy: number;
}

/** Screen offset of a world point for the true-isometric camera (x right, y up). */
export const toScreen = (p: THREE.Vector3): ScreenPoint => ({ sx: (p.x - p.z) / S2, sy: (2 * p.y - p.x - p.z) / S6 });

/** World offset (on the ground) that moves a point `s` units to the right on screen. */
export const screenRight = (s: number) => new THREE.Vector3(s / S2, 0, -s / S2);

/** World point at height `y` shown at a screen offset. */
export const fromScreen = (sx: number, sy: number, y: number) =>
  new THREE.Vector3((S2 * sx + 2 * y - S6 * sy) / 2, y, (2 * y - S6 * sy - S2 * sx) / 2);

/** Ground point (y = 0) shown at a screen offset. */
const groundAt = (sx: number, sy: number) => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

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

/** Keeps the stage framed on the box; call `fit()` every frame (it only acts when the aspect or the box changes). */
export function createFramer(stage: IsoStage, first: ScreenBox) {
  const seen = { aspect: 0, box: first };
  const fit = () => {
    const aspect = stage.canvas.clientWidth / Math.max(1, stage.canvas.clientHeight);
    if (Math.abs(aspect - seen.aspect) < 0.01) return;
    seen.aspect = aspect;
    const box = seen.box;
    const halfW = (box.sx1 - box.sx0) / 2 + MARGIN;
    const foot = aspect < 1.1 ? FOOT_SHARE : 0;
    const hud = aspect < 1.1 ? HUD_SHARE_TALL : HUD_SHARE;
    const halfH = (box.sy1 - box.sy0 + 2 * MARGIN) / (1 - hud - foot) / 2;
    const ground = groundAt((box.sx0 + box.sx1) / 2, box.sy0 - MARGIN - 2 * foot * halfH + halfH);
    const half = aspect < 1.1 ? Math.max(halfW / 1.25, (halfH * aspect) / 1.25) : Math.max(halfH, halfW / aspect);
    stage.setView({ x: ground.x, z: ground.z }, half);
  };
  const refit = (box: ScreenBox) => {
    seen.box = box;
    seen.aspect = 0;
    fit();
  };
  return { fit, refit };
}
