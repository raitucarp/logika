import type * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { IsoStage } from "../engine";
import { groundAt, toScreen } from "./layout";

/**
 * Camera framing: every sign, tree top, loom corner and the bell must fit the
 * canvas, with the top ~16% left free for the HUD chips. Wide canvases fit the
 * height, portrait canvases (the stage widens the view there) fit the width.
 */

const HUD_SHARE = 0.16;
const MARGIN = 0.3;

export interface Box {
  sx0: number;
  sx1: number;
  sy0: number;
  sy1: number;
}

export function screenBox(points: THREE.Vector3[], sprites: THREE.Sprite[]): Box {
  const pts = map(points, (p) => toScreen(p.x, p.y, p.z));
  const spr = flatMap(sprites, (s) => {
    const p = s.getWorldPosition(s.position.clone());
    const c = toScreen(p.x, p.y, p.z);
    const [hw, hh] = [s.scale.x / 2, s.scale.y / 2];
    return [
      { sx: c.sx - hw, sy: c.sy - hh },
      { sx: c.sx + hw, sy: c.sy + hh },
    ];
  });
  const all = [...pts, ...spr];
  return {
    sx0: min(map(all, "sx")) ?? -5,
    sx1: max(map(all, "sx")) ?? 5,
    sy0: min(map(all, "sy")) ?? -3,
    sy1: max(map(all, "sy")) ?? 3,
  };
}

/** Keeps the stage framed on `box`; call `fit()` every frame (it only acts when the aspect changes). */
export function createFramer(stage: IsoStage, box: Box) {
  const halfW = (box.sx1 - box.sx0) / 2 + MARGIN;
  const height = (box.sy1 - box.sy0 + 2 * MARGIN) / (1 - HUD_SHARE);
  const halfH = height / 2;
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
