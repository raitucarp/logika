import type * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { IsoStage } from "../engine";
import { groundAt, toScreen } from "./layout";

/**
 * Camera framing. Wide canvases: every sign, tree top, layer corner and the
 * boat fit the height, with the top ~17% left free for the HUD chips.
 * Portrait canvases (aspect < 1.1, where the stage widens the view by
 * 1.25 / aspect): only the playable items and the board are framed, between
 * the HUD rows on top (~22%) and the two overlay buttons at the bottom (~11%).
 */

export const TALL = 1.1;
const HUD_SHARE = 0.17;
const HUD_TALL = 0.22;
const FOOT_TALL = 0.11;
const MARGIN = 0.35;
const MARGIN_TALL = 0.15;

export interface Box {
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

/**
 * View for a box on a canvas of this aspect: the screen point at the canvas
 * centre, the half height to hand to the stage, and the half height the
 * camera really shows (`seen`, in screen units).
 */
export function frameView(box: Box, aspect: number) {
  const tall = aspect < TALL;
  const margin = tall ? MARGIN_TALL : MARGIN;
  const [hud, foot] = tall ? [HUD_TALL, FOOT_TALL] : [HUD_SHARE, 0];
  const halfW = (box.sx1 - box.sx0) / 2 + margin;
  const halfH = (box.sy1 - box.sy0 + 2 * margin) / (1 - hud - foot) / 2;
  const seen = Math.max(halfH, halfW / aspect);
  const sx = (box.sx0 + box.sx1) / 2;
  // Wide: the box hangs from the HUD band as before. Tall: it sits centred between the HUD and the buttons.
  const sy = tall ? (box.sy0 + box.sy1) / 2 + seen * (hud - foot) : box.sy0 - margin + halfH;
  const half = tall ? (seen * aspect) / 1.25 : seen;
  return { sx, sy, seen, half, center: groundAt(sx, sy) };
}

/** Keeps the stage framed; call `fit()` every frame (it only re-arranges and re-frames when the aspect changes). */
export function createFramer(stage: IsoStage, arrange: (aspect: number) => Box) {
  const seen = { aspect: 0 };
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = stage.canvas;
    if (w < 1 || h < 1) return;
    const aspect = w / h;
    if (Math.abs(aspect - seen.aspect) < 0.01) return;
    seen.aspect = aspect;
    const view = frameView(arrange(aspect), aspect);
    stage.setView({ x: view.center.x, z: view.center.z }, view.half);
  };
  return { fit };
}
