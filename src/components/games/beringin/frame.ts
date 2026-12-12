import * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { IsoStage } from "../engine";
import { SITE_TURN, TEXT_MIN } from "./layout";

/**
 * Camera framing on the playable items only (the banyan with every knot it
 * can grow, the seed tray, the climb window and the papan; scenery may be
 * cropped), with the top 16% left free for the HUD chips. Wide canvases fit
 * the height, portrait canvases (the stage widens the view there) fit the
 * width.
 */

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);
const HUD_SHARE = 0.16;
const MARGIN = 0.18;
/** The reference desktop canvas the 14 px rule is checked on. */
const DESK = 1221 / 686;
const MIN_PX = 14.5;

interface ScreenPoint {
  sx: number;
  sy: number;
}

export interface ScreenBox {
  sx0: number;
  sx1: number;
  sy0: number;
  sy1: number;
}

/** Screen offset of a world point for the true-isometric camera (x right, y up). */
const toScreen = (p: THREE.Vector3): ScreenPoint => ({ sx: (p.x - p.z) / S2, sy: (2 * p.y - p.x - p.z) / S6 });

/** Ground point (y = 0) shown at a screen offset. */
const groundAt = (sx: number, sy: number) => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

/** A point of the (turned) site in world space. */
export const siteToWorld = (p: THREE.Vector3) => p.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), SITE_TURN);

const boxCorners = (box: THREE.Box3) =>
  flatMap([box.min.x, box.max.x], (x) => flatMap([box.min.y, box.max.y], (y) => map([box.min.z, box.max.z], (z) => new THREE.Vector3(x, y, z))));

const pointsOf = (o: THREE.Object3D): ScreenPoint[] => {
  if (o instanceof THREE.Sprite) {
    const c = toScreen(o.getWorldPosition(new THREE.Vector3()));
    const s = o.getWorldScale(new THREE.Vector3());
    return [
      { sx: c.sx - s.x / 2, sy: c.sy - s.y / 2 },
      { sx: c.sx + s.x / 2, sy: c.sy + s.y / 2 },
    ];
  }
  if (!(o instanceof THREE.Mesh)) return [];
  if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
  return map(boxCorners(o.geometry.boundingBox ?? new THREE.Box3()), (p) => toScreen(p.applyMatrix4(o.matrixWorld)));
};

const shownOf = (o: THREE.Object3D): THREE.Object3D[] => (o.visible && !o.userData.noFrame ? [o, ...flatMap(o.children, shownOf)] : []);

/** Screen box of everything visible under `roots` plus extra world points. */
export function screenBox(roots: THREE.Object3D[], extra: THREE.Vector3[]): ScreenBox {
  roots.forEach((r) => r.updateMatrixWorld(true));
  const all = [...flatMap(flatMap(roots, shownOf), pointsOf), ...map(extra, toScreen)];
  return {
    sx0: min(map(all, "sx")) ?? -5,
    sx1: max(map(all, "sx")) ?? 5,
    sy0: min(map(all, "sy")) ?? -3,
    sy1: max(map(all, "sy")) ?? 3,
  };
}

const halves = (box: ScreenBox) => ({
  halfW: (box.sx1 - box.sx0) / 2 + MARGIN,
  halfH: (box.sy1 - box.sy0 + 2 * MARGIN) / (1 - HUD_SHARE) / 2,
});

/** Half-height of the view for a canvas aspect. */
export function viewHalf(box: ScreenBox, aspect: number) {
  const { halfW, halfH } = halves(box);
  return aspect < 1.1 ? Math.max(halfW / 1.25, (halfH * aspect) / 1.25) : Math.max(halfH, halfW / aspect);
}

/** Letter height (CSS px) of the smallest in-world text on the reference canvas. */
export const smallestPx = (box: ScreenBox, scale = 1) => (228.7 * TEXT_MIN * scale) / viewHalf(box, DESK);

/** Factor that lifts every text size so the smallest reads at 14 px or more (1 when it already does). */
export const legibleScale = (box: ScreenBox) => Math.max(1, MIN_PX / smallestPx(box));

/** Keeps the stage framed on the box; call `fit()` every frame (it only acts when the aspect changes). */
export function createFramer(stage: IsoStage, box: ScreenBox) {
  const seen = { aspect: 0 };
  const fit = () => {
    const aspect = stage.canvas.clientWidth / Math.max(1, stage.canvas.clientHeight);
    if (Math.abs(aspect - seen.aspect) < 0.01) return;
    seen.aspect = aspect;
    const half = viewHalf(box, aspect);
    // The box sits in the middle of the part of the view below the HUD band.
    const real = aspect < 1.1 ? (half * 1.25) / aspect : half;
    const ground = groundAt((box.sx0 + box.sx1) / 2, (box.sy0 + box.sy1) / 2 + real * HUD_SHARE);
    stage.setView({ x: ground.x, z: ground.z }, half);
  };
  return { fit };
}
