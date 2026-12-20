import * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { IsometricStage } from "../engine";
import { bandsOf, MARGIN, PORTRAIT_ASPECT } from "./look";

/**
 * Camera framing: every visible mesh and sign of the hill (plus the room the
 * tallest round needs) must fit the canvas, with bands left free for the
 * HUD chips on top and the overlay buttons below. Portrait canvases (the
 * stage widens the view there) and wide ones both fit whichever of width and
 * height is tighter.
 */

const SQUARE_ROOT_OF_TWO = Math.SQRT2;
const SQUARE_ROOT_OF_SIX = Math.sqrt(6);

interface ScreenPoint {
  readonly screenX: number;
  readonly screenY: number;
}

/** Screen offset of a world point for the true-isometric camera (x right, y up). */
const toScreen = ({ x, z, y }: THREE.Vector3): ScreenPoint => ({
  screenX: (x - z) / SQUARE_ROOT_OF_TWO,
  screenY: (2 * y - x - z) / SQUARE_ROOT_OF_SIX,
});

/** Ground point (y = 0) shown at a screen offset. */
const groundAt = (screenX: number, screenY: number) => ({
  x: (SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
  z: (-SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
});

const boxCorners = (box: THREE.Box3) => {
  const createBoxCorner = (x: number) => {
    const createCornersAtY = (y: number) => {
      const createCornerPoint = (z: number) => new THREE.Vector3(x, y, z);
      return map([box.min.z, box.max.z], createCornerPoint);
    };
    return flatMap([box.min.y, box.max.y], createCornersAtY);
  };
  return flatMap([box.min.x, box.max.x], createBoxCorner);
};

/** Screen points covering one object: a sprite's rectangle or the corners of a mesh's box. */
const pointsOf = (node: THREE.Object3D): ScreenPoint[] => {
  if (node instanceof THREE.Sprite) {
    const point = toScreen(node.getWorldPosition(new THREE.Vector3()));
    const otherPoint = node.getWorldScale(new THREE.Vector3());
    return [
      { screenX: point.screenX - otherPoint.x / 2, screenY: point.screenY - otherPoint.y / 2 },
      { screenX: point.screenX + otherPoint.x / 2, screenY: point.screenY + otherPoint.y / 2 },
    ];
  }
  if (!(node instanceof THREE.Mesh)) return [];
  // The geometry's own box carried by the mesh's matrix: tight even for meshes of the turned site.
  if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
  const box = node.geometry.boundingBox ?? new THREE.Box3();
  const toCornerOnScreen = (boxCorner: THREE.Vector3) => toScreen(boxCorner.applyMatrix4(node.matrixWorld));
  return map(boxCorners(box), toCornerOnScreen);
};

/** The object and its visible descendants (skipping hit volumes flagged `noFrame`). */
const shown = (node: THREE.Object3D): THREE.Object3D[] =>
  node.visible && !node.userData.noFrame ? [node, ...flatMap(node.children, shown)] : [];

export interface ScreenBox {
  readonly screenX0: number;
  readonly screenX1: number;
  readonly screenY0: number;
  readonly screenY1: number;
}

const updateMatrixWorldForScreenBox = (root: THREE.Object3D) => root.updateMatrixWorld(true);

/** Screen box of everything visible under `roots` plus extra world points. */
export function screenBox(roots: THREE.Object3D[], extra: THREE.Vector3[]): ScreenBox {
  roots.forEach(updateMatrixWorldForScreenBox);
  const all = [...flatMap(flatMap(roots, shown), pointsOf), ...map(extra, toScreen)];
  return {
    screenX0: min(map(all, "screenX")) ?? -5,
    screenX1: max(map(all, "screenX")) ?? 5,
    screenY0: min(map(all, "screenY")) ?? -3,
    screenY1: max(map(all, "screenY")) ?? 3,
  };
}

/**
 * The view (ground centre and half height before the stage widens portrait
 * views by 1.25 / aspect) that shows `box` centred between the HUD band and
 * the button band of a `cw` × `ch` canvas.
 */
export function viewFor(box: ScreenBox, cellWidth: number, cellHeight: number) {
  const { screenX1, screenX0, screenY1, screenY0 } = box;
  const aspect = cellWidth / cellHeight;
  const isPortrait = aspect < PORTRAIT_ASPECT;
  const bands = bandsOf(cellWidth, cellHeight);
  const [top, bottom] = [bands.top / cellHeight, bands.bottom / cellHeight];
  const halfWidth = (screenX1 - screenX0) / 2 + MARGIN;
  const halfHeight = (screenY1 - screenY0 + 2 * MARGIN) / (1 - top - bottom) / 2;
  const half = isPortrait
    ? Math.max(halfWidth / 1.25, (halfHeight * aspect) / 1.25)
    : Math.max(halfHeight, halfWidth / aspect);
  const shown = isPortrait ? (half * 1.25) / aspect : half;
  const centerScreenY = (screenY0 + screenY1) / 2 + shown * (top - bottom);
  return { center: groundAt((screenX0 + screenX1) / 2, centerScreenY), half };
}

/** Keeps the stage framed on the box; call `fit()` every frame (it only acts when the canvas size changes), `refit` after a new layout. */
export function createFramer(stage: IsometricStage, first: ScreenBox) {
  const { canvas, setView } = stage;
  const seen = { size: "", box: first };
  const fit = () => {
    const [cellWidth, cellHeight] = [Math.max(1, canvas.clientWidth), Math.max(1, canvas.clientHeight)];
    if (`${cellWidth}x${cellHeight}` === seen.size) return;
    seen.size = `${cellWidth}x${cellHeight}`;
    const view = viewFor(seen.box, cellWidth, cellHeight);
    setView(view.center, view.half);
  };
  const refit = (box: ScreenBox) => {
    seen.box = box;
    seen.size = "";
    fit();
  };
  return { fit, refit };
}
