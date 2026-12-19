import * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { IsoStage } from "../engine";
import { groundAt, toScreen, type ScreenBox } from "./layout";

export type { ScreenBox };

/**
 * Camera framing: every playable piece and sign of the village (plus the room
 * the ropes and the board need; the hillside backdrop is skipped and may be
 * cropped) must fit the canvas between the HUD band on top and the level
 * buttons at the bottom.
 */

/** Canvases narrower than this are portrait phones (the stage widens their view). */
export const PORTRAIT = 1.1;

interface ScreenPoint {
  readonly sx: number;
  readonly sy: number;
}

const boxCorners = (box: THREE.Box3) =>
  flatMap([box.min.x, box.max.x], (x) => flatMap([box.min.y, box.max.y], (y) => map([box.min.z, box.max.z], (z) => new THREE.Vector3(x, y, z))));

/** Corners of a mesh's own bounding box carried into the world (tight for rotated meshes). */
const ownCorners = (mesh: THREE.Mesh) => {
  if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
  return map(boxCorners(mesh.geometry.boundingBox ?? new THREE.Box3()), (boxCorner) => boxCorner.applyMatrix4(mesh.matrixWorld));
};

/** Screen points covering one object: a sprite's rectangle or a mesh's bounding box (world-aligned, or its own when `tight`). */
const pointsOf = (node: THREE.Object3D, isTight: boolean): ScreenPoint[] => {
  if (node instanceof THREE.Sprite) {
    const c = toScreen(node.getWorldPosition(new THREE.Vector3()));
    const point = node.getWorldScale(new THREE.Vector3());
    return [
      { sx: c.sx - point.x / 2, sy: c.sy - point.y / 2 },
      { sx: c.sx + point.x / 2, sy: c.sy + point.y / 2 },
    ];
  }
  if (!(node instanceof THREE.Mesh)) return [];
  return map(isTight ? ownCorners(node) : boxCorners(new THREE.Box3().setFromObject(node)), toScreen);
};

/** The object and its visible descendants (skipping hit volumes flagged `noFrame`). */
const shown = (node: THREE.Object3D): THREE.Object3D[] => (node.visible && !node.userData.noFrame ? [node, ...flatMap(node.children, shown)] : []);


/** Screen box of everything visible under `root` plus extra world points. */
export function screenBox(root: THREE.Object3D, extra: THREE.Vector3[], isTight = false): ScreenBox {
  root.updateMatrixWorld(true);
  const all = [...flatMap(shown(root), (node) => pointsOf(node, isTight)), ...map(extra, toScreen)];
  return {
    sx0: min(map(all, "sx")) ?? -5,
    sx1: max(map(all, "sx")) ?? 5,
    sy0: min(map(all, "sy")) ?? -3,
    sy1: max(map(all, "sy")) ?? 3,
  };
}

export const unionBox = ({ sx0, sx1, sy0, sy1 }: ScreenBox, otherBox: ScreenBox): ScreenBox => ({
  sx0: Math.min(sx0, otherBox.sx0),
  sx1: Math.max(sx1, otherBox.sx1),
  sy0: Math.min(sy0, otherBox.sy0),
  sy1: Math.max(sy1, otherBox.sy1),
});

/** Bands kept free in CSS px (HUD chips on top, the level buttons at the bottom) and the largest name tag in px. */
const bandsOf = (width: number, height: number, isPortrait: boolean) =>
  isPortrait
    ? { top: width < 500 ? 108 : 84, bottom: 52, margin: 0.1, font: 17 }
    : { top: Math.max(96, 0.16 * height), bottom: 52, margin: 0.18, font: 22 };

/**
 * Keeps the stage framed on `box`; call `fit()` every frame (it only acts
 * when the canvas size changes). `nameH` is the world height of a name tag:
 * on large canvases the view stops growing once tags reach the largest size.
 */
export function createFramer(stage: IsoStage, box: ScreenBox, nameH: number) {
  const { sy0, sy1, sx1, sx0 } = box;
  const { canvas, setView } = stage;
  const middle = (sy0 + sy1) / 2;
  const seen = { size: "" };
  const fit = () => {
    const [w, h] = [Math.max(1, canvas.clientWidth), Math.max(1, canvas.clientHeight)];
    if (`${w}x${h}` === seen.size) return;
    seen.size = `${w}x${h}`;
    const aspect = w / h;
    const isPortrait = aspect < PORTRAIT;
    const band = bandsOf(w, h, isPortrait);
    const [top, bottom] = [band.top / h, band.bottom / h];
    const halfW = (sx1 - sx0) / 2 + band.margin;
    const halfH = (sy1 - sy0 + 2 * band.margin) / (1 - top - bottom) / 2;
    const largest = band.font / ((nameH * 64) / 96);
    // Visible half-height; the stage widens portrait views by 1.25 / aspect, so hand it the matching half.
    const visible = Math.max(halfH, halfW / aspect, h / (2 * largest));
    const half = isPortrait ? (visible * aspect) / 1.25 : visible;
    // Centre the content in the part of the view between the HUD band and the bottom buttons.
    const ground = groundAt((sx0 + sx1) / 2, middle + visible * (top - bottom));
    setView({ x: ground.x, z: ground.z }, half);
  };
  return { fit };
}
