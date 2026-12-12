import type * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { IsoStage } from "../engine";
import { groundAt, toScreen } from "./layout";

/**
 * Camera framing: every sign, tree top, layer corner and the boat must fit the
 * canvas, with the top ~17% left free for the HUD chips. Wide canvases fit the
 * height, portrait canvases (the stage widens the view there) fit the width.
 */

const HUD_SHARE = 0.17;
const MARGIN = 0.35;

interface Box {
  sx0: number;
  sx1: number;
  sy0: number;
  sy1: number;
}

export function screenBox(points: THREE.Vector3[], sprites: THREE.Sprite[]): Box {
  const pts = map(points, (p) => toScreen(p.x, p.y, p.z));
  const spr = flatMap(sprites, (s) => {
    const c = toScreen(s.position.x, s.position.y, s.position.z);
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
  const centerSy = box.sy0 - MARGIN + halfH;
  const ground = groundAt((box.sx0 + box.sx1) / 2, centerSy);
  const seen = { aspect: 0 };
  const fit = () => {
    const aspect = stage.canvas.clientWidth / Math.max(1, stage.canvas.clientHeight);
    if (Math.abs(aspect - seen.aspect) < 0.01) return;
    seen.aspect = aspect;
    const half = aspect < 1.1 ? Math.max(halfW / 1.25, (halfH * aspect) / 1.25) : Math.max(halfH, halfW / aspect);
    stage.setView({ x: ground.x, z: ground.z }, half);
  };
  return { fit };
}
