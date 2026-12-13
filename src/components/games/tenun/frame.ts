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

/** CSS px kept free for the HUD chips (top) and the overlay buttons (bottom): phones wrap the HUD to more rows than tablets. */
const portraitBands = (w: number) => ({ top: w < 500 ? 108 : 84, bottom: 52, side: 6 });

export interface View {
  /** CSS px per screen unit. */
  ppu: number;
  /** Screen point shown at the canvas centre. */
  sx: number;
  sy: number;
}

/** The view that puts `box` in the free band of a portrait canvas. */
export function portraitView(box: ScreenBox, w: number, h: number): View {
  const b = portraitBands(w);
  const free = h - b.top - b.bottom;
  const ppu = Math.min((w - 2 * b.side) / (box.sx1 - box.sx0 + 2 * MARGIN), free / (box.sy1 - box.sy0 + 2 * MARGIN));
  return { ppu, sx: (box.sx0 + box.sx1) / 2, sy: (box.sy0 + box.sy1) / 2 + (b.top + free / 2 - h / 2) / ppu };
}

/** The view of a wide canvas: the box below the HUD band (at least 16% or 96 px), centred across. */
export function wideView(box: ScreenBox, w: number, h: number): View {
  const hud = Math.max(HUD_SHARE, 96 / h);
  const halfW = (box.sx1 - box.sx0) / 2 + MARGIN;
  const halfH = (box.sy1 - box.sy0 + 2 * MARGIN) / (1 - hud) / 2;
  const half = Math.max(halfH, (halfW * h) / w);
  return { ppu: h / (2 * half), sx: (box.sx0 + box.sx1) / 2, sy: box.sy0 - MARGIN + halfH };
}

/**
 * Keeps the stage framed on the box; call `fit()` every frame (it only acts
 * when the aspect or the box changes). Portrait canvases show 2.5·half
 * units across (the stage widens them), wide ones 2·half units down.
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
    const v = aspect < 1.1 ? portraitView(box, w, h) : wideView(box, w, h);
    stage.setView(groundAt(v.sx, v.sy), aspect < 1.1 ? w / v.ppu / 2.5 : h / v.ppu / 2);
  };
  const refit = (box: ScreenBox) => {
    Object.assign(seen, { box, aspect: 0 });
    fit();
  };
  return { fit, refit };
}
