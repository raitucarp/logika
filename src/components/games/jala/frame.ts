import type * as THREE from "three";
import { constant, flatMap, map, max, min } from "lodash-es";
import { match } from "ts-pattern";
import type { IsometricStage } from "../engine";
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
const FOOT_PIXELS = 52;

/** HUD band height in CSS px for a canvas size. */
const hudPixels = (width: number, height: number) =>
  match(width)
    .when(constant(width < 500), constant(108))
    .when(constant(width / height < TALL), constant(84))
    .otherwise(constant(96));

export interface Box {
  readonly screenX0: number;
  readonly screenX1: number;
  readonly screenY0: number;
  readonly screenY1: number;
}

const createOtherPoint = ({ x, y, z }: THREE.Vector3) => toScreen(x, y, z);
const listSpriteCorners = ({ position, scale }: THREE.Sprite) => {
  const center = toScreen(position.x, position.y, position.z);
  const [halfWidth, halfHeight] = [scale.x / 2, scale.y / 2];
  return [
    { screenX: center.screenX - halfWidth, screenY: center.screenY - halfHeight },
    { screenX: center.screenX + halfWidth, screenY: center.screenY + halfHeight },
  ];
};

export function screenBox(points: THREE.Vector3[], sprites: THREE.Sprite[]): Box {
  const otherPoints = map(points, createOtherPoint);
  const sprite = flatMap(sprites, listSpriteCorners);
  const all = [...otherPoints, ...sprite];
  return {
    screenX0: min(map(all, "screenX")) ?? -5,
    screenX1: max(map(all, "screenX")) ?? 5,
    screenY0: min(map(all, "screenY")) ?? -3,
    screenY1: max(map(all, "screenY")) ?? 3,
  };
}

/**
 * View for a box on a canvas `w` × `h` CSS px: the screen point at the
 * canvas centre, the half height to hand to the stage, the half height the
 * camera really shows (`seen`, screen units) and the CSS px per unit.
 */
export function frameView(box: Box, width: number, height: number) {
  const { screenX1, screenX0, screenY1, screenY0 } = box;
  const aspect = width / height;
  const [hud, foot] = [hudPixels(width, height) / height, FOOT_PIXELS / height];
  const halfWidth = (screenX1 - screenX0) / 2 + MARGIN;
  const halfHeight = (screenY1 - screenY0 + 2 * MARGIN) / (1 - hud - foot) / 2;
  const seen = Math.max(halfHeight, halfWidth / aspect);
  const screenX = (screenX0 + screenX1) / 2;
  // The box sits centred between the HUD band and the buttons.
  const screenY = (screenY0 + screenY1) / 2 + seen * (hud - foot);
  const half = aspect < TALL ? (seen * aspect) / 1.25 : seen;
  return { sx: screenX, sy: screenY, seen, half, ppu: height / (2 * seen), center: groundAt(screenX, screenY) };
}

type ArrangeFunction = (width: number, height: number) => Box;

/** Keeps the stage framed; call `fit()` every frame (it only re-arranges and re-frames when the canvas size changes). */
export function createFramer(stage: IsometricStage, arrange: ArrangeFunction) {
  const { canvas, setView } = stage;
  const seen = { width: 0, height: 0 };
  const fit = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (width < 1 || height < 1 || (Math.abs(width - seen.width) < 1 && Math.abs(height - seen.height) < 1)) return;
    Object.assign(seen, { width, height });
    const view = frameView(arrange(width, height), width, height);
    setView({ x: view.center.x, z: view.center.z }, view.half);
  };
  return { fit };
}
