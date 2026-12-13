import * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { IsoStage } from "../engine";
import { BANDS, MARGIN, PORTRAIT_ASPECT } from "./look";

/**
 * Camera framing: every visible mesh and sign of the hill (plus the room the
 * tallest round needs) must fit the canvas, with a band left free for the
 * HUD chips on top (and on phones one for the overlay buttons below). Wide
 * canvases fit the height, portrait canvases (the stage widens the view
 * there) fit whichever of width and height is tighter.
 */

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);

interface ScreenPoint {
  sx: number;
  sy: number;
}

/** Screen offset of a world point for the true-isometric camera (x right, y up). */
const toScreen = (p: THREE.Vector3): ScreenPoint => ({ sx: (p.x - p.z) / S2, sy: (2 * p.y - p.x - p.z) / S6 });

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

/** The object and its visible descendants (skipping hit volumes flagged `noFrame`). */
const shown = (o: THREE.Object3D): THREE.Object3D[] => (o.visible && !o.userData.noFrame ? [o, ...flatMap(o.children, shown)] : []);

export interface ScreenBox {
  sx0: number;
  sx1: number;
  sy0: number;
  sy1: number;
}

/** Screen box of everything visible under `roots` plus extra world points. */
export function screenBox(roots: THREE.Object3D[], extra: THREE.Vector3[]): ScreenBox {
  roots.forEach((r) => r.updateMatrixWorld(true));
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
 * views by 1.25 / aspect) that shows `box` inside the bands. Wide canvases
 * keep the box's bottom on the bottom margin; portrait canvases centre it
 * between the HUD band and the button band.
 */
export function viewFor(box: ScreenBox, aspect: number) {
  const portrait = aspect < PORTRAIT_ASPECT;
  const bands = portrait ? BANDS.portrait : BANDS.landscape;
  const halfW = (box.sx1 - box.sx0) / 2 + MARGIN;
  const halfH = (box.sy1 - box.sy0 + 2 * MARGIN) / (1 - bands.top - bands.bottom) / 2;
  const half = portrait ? Math.max(halfW / 1.25, (halfH * aspect) / 1.25) : Math.max(halfH, halfW / aspect);
  const shown = portrait ? (half * 1.25) / aspect : half;
  const centerSy = portrait ? (box.sy0 + box.sy1) / 2 + shown * (bands.top - bands.bottom) : box.sy0 - MARGIN + halfH;
  return { center: groundAt((box.sx0 + box.sx1) / 2, centerSy), half };
}

/** Keeps the stage framed on the box; call `fit()` every frame (it only acts when the aspect changes), `refit` after a new layout. */
export function createFramer(stage: IsoStage, first: ScreenBox) {
  const seen = { aspect: 0, box: first };
  const fit = () => {
    const aspect = stage.canvas.clientWidth / Math.max(1, stage.canvas.clientHeight);
    if (Math.abs(aspect - seen.aspect) < 0.01) return;
    seen.aspect = aspect;
    const view = viewFor(seen.box, aspect);
    stage.setView(view.center, view.half);
  };
  const refit = (box: ScreenBox) => {
    seen.box = box;
    seen.aspect = 0;
    fit();
  };
  return { fit, refit };
}
