import * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { IsometricStage } from "../engine";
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
  readonly screenX: number;
  readonly screenY: number;
}

const boxCorners = (box: THREE.Box3) => {
  const createBoxCorner = (x: number) => {
    const listCornersAtHeight = (y: number) => {
      const createCorner = (z: number) => new THREE.Vector3(x, y, z);
      return map([box.min.z, box.max.z], createCorner);
    };
    return flatMap([box.min.y, box.max.y], listCornersAtHeight);
  };
  return flatMap([box.min.x, box.max.x], createBoxCorner);
};

/** Corners of a mesh's own bounding box carried into the world (tight for rotated meshes). */
const ownCorners = (mesh: THREE.Mesh) => {
  if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
  const toWorldCorner = (boxCorner: THREE.Vector3) => boxCorner.applyMatrix4(mesh.matrixWorld);
  return map(boxCorners(mesh.geometry.boundingBox ?? new THREE.Box3()), toWorldCorner);
};

/** Screen points covering one object: a sprite's rectangle or a mesh's bounding box (world-aligned, or its own when `tight`). */
const pointsOf = (node: THREE.Object3D, isTight: boolean): ScreenPoint[] => {
  if (node instanceof THREE.Sprite) {
    const center = toScreen(node.getWorldPosition(new THREE.Vector3()));
    const point = node.getWorldScale(new THREE.Vector3());
    return [
      { screenX: center.screenX - point.x / 2, screenY: center.screenY - point.y / 2 },
      { screenX: center.screenX + point.x / 2, screenY: center.screenY + point.y / 2 },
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
  const readPoints = (node: THREE.Object3D) => pointsOf(node, isTight);
  const all = [...flatMap(shown(root), readPoints), ...map(extra, toScreen)];
  return {
    screenX0: min(map(all, "screenX")) ?? -5,
    screenX1: max(map(all, "screenX")) ?? 5,
    screenY0: min(map(all, "screenY")) ?? -3,
    screenY1: max(map(all, "screenY")) ?? 3,
  };
}

export const unionBox = ({ screenX0, screenX1, screenY0, screenY1 }: ScreenBox, otherBox: ScreenBox): ScreenBox => ({
  screenX0: Math.min(screenX0, otherBox.screenX0),
  screenX1: Math.max(screenX1, otherBox.screenX1),
  screenY0: Math.min(screenY0, otherBox.screenY0),
  screenY1: Math.max(screenY1, otherBox.screenY1),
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
export function createFramer(stage: IsometricStage, box: ScreenBox, nameHeight: number) {
  const { screenY0, screenY1, screenX1, screenX0 } = box;
  const { canvas, setView } = stage;
  const middle = (screenY0 + screenY1) / 2;
  const seen = { size: "" };
  const fit = () => {
    const [width, height] = [Math.max(1, canvas.clientWidth), Math.max(1, canvas.clientHeight)];
    if (`${width}x${height}` === seen.size) return;
    seen.size = `${width}x${height}`;
    const aspect = width / height;
    const isPortrait = aspect < PORTRAIT;
    const band = bandsOf(width, height, isPortrait);
    const [top, bottom] = [band.top / height, band.bottom / height];
    const halfWidth = (screenX1 - screenX0) / 2 + band.margin;
    const halfHeight = (screenY1 - screenY0 + 2 * band.margin) / (1 - top - bottom) / 2;
    const largest = band.font / ((nameHeight * 64) / 96);
    // Visible half-height; the stage widens portrait views by 1.25 / aspect, so hand it the matching half.
    const visible = Math.max(halfHeight, halfWidth / aspect, height / (2 * largest));
    const half = isPortrait ? (visible * aspect) / 1.25 : visible;
    // Centre the content in the part of the view between the HUD band and the bottom buttons.
    const ground = groundAt((screenX0 + screenX1) / 2, middle + visible * (top - bottom));
    setView({ x: ground.x, z: ground.z }, half);
  };
  return { fit };
}
