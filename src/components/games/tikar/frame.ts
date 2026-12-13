import type * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { IsoStage } from "../engine";
import { groundAt, toScreen } from "./layout";
import { hudShare, PHONE } from "./phone";

/**
 * Camera framing: every sign, tree top, loom corner and the bell must fit the
 * canvas, with the top ~16% left free for the HUD chips. Wide canvases fit the
 * height, portrait canvases (the stage widens the view there) fit the width.
 * The phone layout keeps the phone bands free instead: the (wrapped) HUD chips
 * on top and the round buttons at the bottom.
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

/** Keeps the stage framed on `box`; call `fit()` every frame (it only acts when the canvas size changes). */
export function createFramer(stage: IsoStage, box: Box, phone: boolean) {
  const margin = phone ? PHONE.margin : MARGIN;
  const seen = { w: 0, h: 0 };
  const fit = () => {
    const [cw, ch] = [stage.canvas.clientWidth, Math.max(1, stage.canvas.clientHeight)];
    if (Math.abs(cw - seen.w) < 1 && Math.abs(ch - seen.h) < 1) return;
    Object.assign(seen, { w: cw, h: ch });
    const aspect = cw / ch;
    const [hud, foot] = phone ? [hudShare(ch), PHONE.foot] : [HUD_SHARE, 0];
    const halfW = (box.sx1 - box.sx0) / 2 + margin;
    const halfH = (box.sy1 - box.sy0 + 2 * margin) / (1 - hud - foot) / 2;
    const portrait = aspect < 1.1;
    const half = portrait ? Math.max(halfW / 1.25, (halfH * aspect) / 1.25) : Math.max(halfH, halfW / aspect);
    // Visible half-height, then centre the content in the part of the view between the bands.
    const visible = portrait ? (half * 1.25) / aspect : half;
    const ground = groundAt((box.sx0 + box.sx1) / 2, (box.sy0 + box.sy1) / 2 + visible * (hud - foot));
    stage.setView({ x: ground.x, z: ground.z }, half);
  };
  return { fit };
}
