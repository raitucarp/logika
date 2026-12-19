import * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { IsoStage } from "../engine";
import { bandsOf, MARGIN, PORTRAIT_ASPECT } from "./look";

/**
 * Camera framing: every visible mesh and sign of the hill (plus the room the
 * tallest round needs) must fit the canvas, with bands left free for the
 * HUD chips on top and the overlay buttons below. Portrait canvases (the
 * stage widens the view there) and wide ones both fit whichever of width and
 * height is tighter.
 */

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);

interface ScreenPoint {
  readonly sx: number;
  readonly sy: number;
}

/** Screen offset of a world point for the true-isometric camera (x right, y up). */
const toScreen = ({ x, z, y }: THREE.Vector3): ScreenPoint => ({ sx: (x - z) / S2, sy: (2 * y - x - z) / S6 });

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

/** The object and its visible descendants (skipping hit volumes flagged `noFrame`). */
const shown = (node: THREE.Object3D): THREE.Object3D[] => (node.visible && !node.userData.noFrame ? [node, ...flatMap(node.children, shown)] : []);

export interface ScreenBox {
  readonly sx0: number;
  readonly sx1: number;
  readonly sy0: number;
  readonly sy1: number;
}

/** Screen box of everything visible under `roots` plus extra world points. */
export function screenBox(roots: THREE.Object3D[], extra: THREE.Vector3[]): ScreenBox {
  roots.forEach((root) => root.updateMatrixWorld(true));
  const all = [...flatMap(flatMap(roots, shown), pointsOf), ...map(extra, toScreen)];
  return {
    sx0: min(map(all, "sx")) ?? -5,
    sx1: max(map(all, "sx")) ?? 5,
    sy0: min(map(all, "sy")) ?? -3,
    sy1: max(map(all, "sy")) ?? 3,
  };
}

/**
 * The view (ground centre and half height before the stage widens portrait
 * views by 1.25 / aspect) that shows `box` centred between the HUD band and
 * the button band of a `cw` × `ch` canvas.
 */
export function viewFor(box: ScreenBox, cw: number, ch: number) {
  const { sx1, sx0, sy1, sy0 } = box;
  const aspect = cw / ch;
  const isPortrait = aspect < PORTRAIT_ASPECT;
  const bands = bandsOf(cw, ch);
  const [top, bottom] = [bands.top / ch, bands.bottom / ch];
  const halfW = (sx1 - sx0) / 2 + MARGIN;
  const halfH = (sy1 - sy0 + 2 * MARGIN) / (1 - top - bottom) / 2;
  const half = isPortrait ? Math.max(halfW / 1.25, (halfH * aspect) / 1.25) : Math.max(halfH, halfW / aspect);
  const shown = isPortrait ? (half * 1.25) / aspect : half;
  const centerSy = (sy0 + sy1) / 2 + shown * (top - bottom);
  return { center: groundAt((sx0 + sx1) / 2, centerSy), half };
}

/** Keeps the stage framed on the box; call `fit()` every frame (it only acts when the canvas size changes), `refit` after a new layout. */
export function createFramer(stage: IsoStage, first: ScreenBox) {
  const { canvas, setView } = stage;
  const seen = { size: "", box: first };
  const fit = () => {
    const [cw, ch] = [Math.max(1, canvas.clientWidth), Math.max(1, canvas.clientHeight)];
    if (`${cw}x${ch}` === seen.size) return;
    seen.size = `${cw}x${ch}`;
    const view = viewFor(seen.box, cw, ch);
    setView(view.center, view.half);
  };
  const refit = (box: ScreenBox) => {
    seen.box = box;
    seen.size = "";
    fit();
  };
  return { fit, refit };
}
