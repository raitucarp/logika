import * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { IsoStage } from "../engine";

/**
 * Camera framing on the playable pieces only (bench, card, rack, tool
 * stations, their signs; scenery is flagged `noFrame`), with the top ~16%
 * left free for the HUD chips on wide canvases; portrait canvases keep bands
 * for the HUD and the overlay buttons.
 */

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);
const HUD_SHARE = 0.16;
const MARGIN = 0.2;

interface ScreenPoint {
  sx: number;
  sy: number;
}

/** Screen offset of a world point for the true-isometric camera (x right, y up). */
export const toScreen = (p: THREE.Vector3): ScreenPoint => ({ sx: (p.x - p.z) / S2, sy: (2 * p.y - p.x - p.z) / S6 });

/** Ground point (y = 0) shown at a screen offset. */
const groundAt = (sx: number, sy: number) => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

const boxCorners = (box: THREE.Box3) =>
  flatMap([box.min.x, box.max.x], (x) => flatMap([box.min.y, box.max.y], (y) => map([box.min.z, box.max.z], (z) => new THREE.Vector3(x, y, z))));

/** Screen points covering one object: a sprite's rectangle or the corners of a mesh's box. */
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
  // The geometry's own box carried by the mesh's matrix: tight even for meshes of the turned site.
  if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
  const box = o.geometry.boundingBox ?? new THREE.Box3();
  return map(boxCorners(box), (p) => toScreen(p.applyMatrix4(o.matrixWorld)));
};

/** The object and its visible descendants (skipping scenery and hit volumes flagged `noFrame`). */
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

/** Canvas share of the HUD chips (top) and the overlay buttons (bottom) on portrait phones, in CSS px or shares. */
const PORTRAIT_BANDS = { top: 0.22, topPx: 108, bottom: 0.11, bottomPx: 50, sidePx: 6 };

/** Pixels per screen unit and the screen point at the canvas centre that put `box` in the free band of a portrait canvas. */
export function portraitView(box: ScreenBox, w: number, h: number) {
  const top = Math.max(PORTRAIT_BANDS.top * h, PORTRAIT_BANDS.topPx);
  const bottom = Math.max(PORTRAIT_BANDS.bottom * h, PORTRAIT_BANDS.bottomPx);
  const free = h - top - bottom;
  const ppu = Math.min((w - 2 * PORTRAIT_BANDS.sidePx) / (box.sx1 - box.sx0 + 2 * MARGIN), free / (box.sy1 - box.sy0 + 2 * MARGIN));
  return { ppu, sx: (box.sx0 + box.sx1) / 2, sy: (box.sy0 + box.sy1) / 2 + (top + free / 2 - h / 2) / ppu };
}

/**
 * Keeps the stage framed on the box; call `fit()` every frame (it only acts
 * when the aspect or the box changes). Wide canvases keep the HUD share on
 * top; portrait ones fit the box between the HUD and the overlay buttons
 * (the stage shows 2.5·half across there, so half = width / 2.5 units).
 */
export function createFramer(stage: IsoStage) {
  const seen = { aspect: 0, box: null as ScreenBox | null };
  const fit = () => {
    const w = stage.canvas.clientWidth;
    const h = Math.max(1, stage.canvas.clientHeight);
    const aspect = w / h;
    const box = seen.box;
    if (!box || Math.abs(aspect - seen.aspect) < 0.01) return;
    seen.aspect = aspect;
    if (aspect < 1.1) {
      const v = portraitView(box, w, h);
      stage.setView(groundAt(v.sx, v.sy), w / v.ppu / 2.5);
      return;
    }
    const halfW = (box.sx1 - box.sx0) / 2 + MARGIN;
    const halfH = (box.sy1 - box.sy0 + 2 * MARGIN) / (1 - HUD_SHARE) / 2;
    const ground = groundAt((box.sx0 + box.sx1) / 2, box.sy0 - MARGIN + halfH);
    stage.setView({ x: ground.x, z: ground.z }, Math.max(halfH, halfW / aspect));
  };
  const refit = (box: ScreenBox) => {
    Object.assign(seen, { box, aspect: 0 });
    fit();
  };
  return { fit, refit };
}
