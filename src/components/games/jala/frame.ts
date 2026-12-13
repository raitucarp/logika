import type * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { IsoStage } from "../engine";
import { groundAt, toScreen } from "./layout";

/**
 * Camera framing on the playable items and the board (scenery may be
 * cropped), between the HUD band on top and the two overlay buttons at the
 * bottom, both in CSS px: phones (narrow canvases) wrap the HUD to more
 * rows. Portrait canvases (aspect < 1.1) are widened by the stage by
 * 1.25 / aspect, which the half height handed to it compensates.
 */

export const TALL = 1.1;
const MARGIN = 0.15;
const FOOT_PX = 52;

/** HUD band height in CSS px for a canvas size. */
const hudPx = (w: number, h: number) => (w < 500 ? 108 : w / h < TALL ? 84 : 96);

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
 * View for a box on a canvas `w` × `h` CSS px: the screen point at the
 * canvas centre, the half height to hand to the stage, the half height the
 * camera really shows (`seen`, screen units) and the CSS px per unit.
 */
export function frameView(box: Box, w: number, h: number) {
  const aspect = w / h;
  const [hud, foot] = [hudPx(w, h) / h, FOOT_PX / h];
  const halfW = (box.sx1 - box.sx0) / 2 + MARGIN;
  const halfH = (box.sy1 - box.sy0 + 2 * MARGIN) / (1 - hud - foot) / 2;
  const seen = Math.max(halfH, halfW / aspect);
  const sx = (box.sx0 + box.sx1) / 2;
  // The box sits centred between the HUD band and the buttons.
  const sy = (box.sy0 + box.sy1) / 2 + seen * (hud - foot);
  const half = aspect < TALL ? (seen * aspect) / 1.25 : seen;
  return { sx, sy, seen, half, ppu: h / (2 * seen), center: groundAt(sx, sy) };
}

/** Keeps the stage framed; call `fit()` every frame (it only re-arranges and re-frames when the canvas size changes). */
export function createFramer(stage: IsoStage, arrange: (w: number, h: number) => Box) {
  const seen = { w: 0, h: 0 };
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = stage.canvas;
    if (w < 1 || h < 1 || (Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1)) return;
    Object.assign(seen, { w, h });
    const view = frameView(arrange(w, h), w, h);
    stage.setView({ x: view.center.x, z: view.center.z }, view.half);
  };
  return { fit };
}
