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
  readonly sx: number;
  readonly sy: number;
}

/** Screen offset of a world point for the true-isometric camera (x right, y up). */
export const toScreen = ({ x, z, y }: THREE.Vector3): ScreenPoint => ({ sx: (x - z) / S2, sy: (2 * y - x - z) / S6 });

/** Ground point (y = 0) shown at a screen offset. */
const groundAt = (sx: number, sy: number) => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

const boxCorners = (box: THREE.Box3) =>
  flatMap([box.min.x, box.max.x], (x) => flatMap([box.min.y, box.max.y], (y) => map([box.min.z, box.max.z], (z) => new THREE.Vector3(x, y, z))));

/** Screen points covering one object: a sprite's rectangle or the corners of a mesh's box. */
const pointsOf = (node: THREE.Object3D): ScreenPoint[] => {
  if (node instanceof THREE.Sprite) {
    const point = toScreen(node.getWorldPosition(new THREE.Vector3()));
    const otherPoint = node.getWorldScale(new THREE.Vector3());
    return [
      { sx: point.sx - otherPoint.x / 2, sy: point.sy - otherPoint.y / 2 },
      { sx: point.sx + otherPoint.x / 2, sy: point.sy + otherPoint.y / 2 },
    ];
  }
  if (!(node instanceof THREE.Mesh)) return [];
  // The geometry's own box carried by the mesh's matrix: tight even for meshes of the turned site.
  if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
  const box = node.geometry.boundingBox ?? new THREE.Box3();
  return map(boxCorners(box), (boxCorner) => toScreen(boxCorner.applyMatrix4(node.matrixWorld)));
};

/** The object and its visible descendants (skipping scenery and hit volumes flagged `noFrame`). */
const shown = (node: THREE.Object3D): THREE.Object3D[] => (node.visible && !node.userData.noFrame ? [node, ...flatMap(node.children, shown)] : []);

export interface ScreenBox {
  readonly sx0: number;
  readonly sx1: number;
  readonly sy0: number;
  readonly sy1: number;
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
const portraitBands = (width: number) => ({ top: width < 500 ? 108 : 84, bottom: 52, side: 6 });

export interface View {
  /** CSS px per screen unit. */
  readonly ppu: number;
  /** Screen point shown at the canvas centre. */
  readonly sx: number;
  readonly sy: number;
}

/** The view that puts `box` in the free band of a portrait canvas. */
export function portraitView(box: ScreenBox, width: number, height: number): View {
  const { sx1, sx0, sy1, sy0 } = box;
  const b = portraitBands(width);
  const free = height - b.top - b.bottom;
  const ppu = Math.min((width - 2 * b.side) / (sx1 - sx0 + 2 * MARGIN), free / (sy1 - sy0 + 2 * MARGIN));
  return { ppu, sx: (sx0 + sx1) / 2, sy: (sy0 + sy1) / 2 + (b.top + free / 2 - height / 2) / ppu };
}

/** The view of a wide canvas: the box below the HUD band (at least 16% or 96 px), centred across. */
export function wideView(box: ScreenBox, width: number, height: number): View {
  const { sx1, sx0, sy1, sy0 } = box;
  const hud = Math.max(HUD_SHARE, 96 / height);
  const halfW = (sx1 - sx0) / 2 + MARGIN;
  const halfH = (sy1 - sy0 + 2 * MARGIN) / (1 - hud) / 2;
  const half = Math.max(halfH, (halfW * height) / width);
  return { ppu: height / (2 * half), sx: (sx0 + sx1) / 2, sy: sy0 - MARGIN + halfH };
}

interface SeenState {
  aspect: number;
  box: ScreenBox | null;
}

/**
 * Keeps the stage framed on the box; call `fit()` every frame (it only acts
 * when the aspect or the box changes). Portrait canvases show 2.5·half
 * units across (the stage widens them), wide ones 2·half units down.
 */
export function createFramer(stage: IsoStage) {
  const { canvas, setView } = stage;
  const seen: SeenState = { aspect: 0, box: null };
  const fit = () => {
    const width = canvas.clientWidth;
    const height = Math.max(1, canvas.clientHeight);
    const aspect = width / height;
    const { box } = seen;
    if (!box || Math.abs(aspect - seen.aspect) < 0.01) return;
    seen.aspect = aspect;
    const view = aspect < 1.1 ? portraitView(box, width, height) : wideView(box, width, height);
    setView(groundAt(view.sx, view.sy), aspect < 1.1 ? width / view.ppu / 2.5 : height / view.ppu / 2);
  };
  const refit = (box: ScreenBox) => {
    Object.assign(seen, { box, aspect: 0 });
    fit();
  };
  return { fit, refit };
}
