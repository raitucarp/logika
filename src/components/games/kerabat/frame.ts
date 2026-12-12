import * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { IsoStage } from "../engine";
import { groundAt, toScreen } from "./layout";

/**
 * Camera framing: every playable piece and sign of the village (plus the room
 * the ropes and the board need; the hillside backdrop is skipped and may be
 * cropped) must fit the canvas, with the top ~16% left
 * free for the HUD chips. Wide canvases fit the height, portrait canvases
 * (the stage widens the view there) fit the width.
 */

const HUD_SHARE = 0.16;
const MARGIN = 0.18;

interface ScreenPoint {
  sx: number;
  sy: number;
}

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

export interface ScreenBox {
  sx0: number;
  sx1: number;
  sy0: number;
  sy1: number;
}

/** Screen box of everything visible under `root` plus extra world points. */
export function screenBox(root: THREE.Object3D, extra: THREE.Vector3[]): ScreenBox {
  root.updateMatrixWorld(true);
  const all = [...flatMap(shown(root), pointsOf), ...map(extra, toScreen)];
  return {
    sx0: min(map(all, "sx")) ?? -5,
    sx1: max(map(all, "sx")) ?? 5,
    sy0: min(map(all, "sy")) ?? -3,
    sy1: max(map(all, "sy")) ?? 3,
  };
}

/** Keeps the stage framed on `box`; call `fit()` every frame (it only acts when the aspect changes). */
export function createFramer(stage: IsoStage, box: ScreenBox) {
  const halfW = (box.sx1 - box.sx0) / 2 + MARGIN;
  const halfH = (box.sy1 - box.sy0 + 2 * MARGIN) / (1 - HUD_SHARE) / 2;
  const middle = (box.sy0 + box.sy1) / 2;
  const seen = { aspect: 0 };
  const fit = () => {
    const aspect = stage.canvas.clientWidth / Math.max(1, stage.canvas.clientHeight);
    if (Math.abs(aspect - seen.aspect) < 0.01) return;
    seen.aspect = aspect;
    const portrait = aspect < 1.1;
    const half = portrait ? Math.max(halfW / 1.25, (halfH * aspect) / 1.25) : Math.max(halfH, halfW / aspect);
    // Visible half-height, then centre the content in the part of the view below the HUD band.
    const visible = portrait ? (half * 1.25) / aspect : half;
    const ground = groundAt((box.sx0 + box.sx1) / 2, middle + visible * HUD_SHARE);
    stage.setView({ x: ground.x, z: ground.z }, half);
  };
  return { fit };
}
