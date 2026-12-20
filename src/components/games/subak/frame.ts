import * as THREE from "three";
import { clamp, constant, map, max, min, range, reduce } from "lodash-es";
import { match } from "ts-pattern";
import type { IsometricStage } from "../engine";
import type { Bands, RefineFramingInput } from "./frame-types";
import { ScreenPoint, SQUARE_ROOT_OF_SIX, SQUARE_ROOT_OF_TWO } from "./frame-points";
/** Canvases narrower than this are phones: the title and the HUD chips wrap to two rows each there. */
const PHONE_BELOW = 500;
/** Tablet portrait: the HUD fits on one row each for title and chips. */
const TABLET_HUD_PIXELS = 84;
/** The "Peta babak" / "Ulangi babak" buttons along the bottom. */
const FOOT_PIXELS = 52;
const MARGIN = 0.2;
/** Below this width/height ratio the stage widens its view and the portrait layout takes over. */
export const PORTRAIT_BELOW = 1.1;

export interface ScreenBox {
  readonly screenX0: number;
  readonly screenX1: number;
  readonly screenY0: number;
  readonly screenY1: number;
}

/** World point at height `y` shown at a screen offset (with `y = 0` also the world shift for a screen shift). */
export const fromScreen = (screenX: number, screenY: number, y: number) =>
  new THREE.Vector3(
    (SQUARE_ROOT_OF_TWO * screenX + 2 * y - SQUARE_ROOT_OF_SIX * screenY) / 2,
    y,
    (2 * y - SQUARE_ROOT_OF_SIX * screenY - SQUARE_ROOT_OF_TWO * screenX) / 2
  );

export const boxOf = (points: ScreenPoint[]): ScreenBox => ({
  screenX0: min(map(points, "screenX")) ?? -5,
  screenX1: max(map(points, "screenX")) ?? 5,
  screenY0: min(map(points, "screenY")) ?? -3,
  screenY1: max(map(points, "screenY")) ?? 3,
});

const whenWidthBelowPhoneBelow = () => ({ top: 0.22, bottom: 0.11 });

/** Shares of the canvas height kept free for the HUD (top) and the overlay buttons (bottom). */
const bandsOf = (width: number, height: number): Bands => {
  const whenLandscape = () => ({ top: 0.16, bottom: FOOT_PIXELS / height });
  const otherwiseTablet = () => ({ top: TABLET_HUD_PIXELS / height, bottom: FOOT_PIXELS / height });
  return match(width)
    .when(constant(width / height >= PORTRAIT_BELOW), whenLandscape)
    .when(constant(width < PHONE_BELOW), whenWidthBelowPhoneBelow)
    .otherwise(otherwiseTablet);
};

/** Font size (CSS px) of the in-world text for a canvas: 13 px on phones up to 17 px on large screens. */
const fontPixels = (width: number, height: number) => clamp(Math.min(width, height) / 42, 13, 17);

/** Stage half-height (world units) that shows `box` inside the free band. */
const halfFor = ({ screenX1, screenX0, screenY1, screenY0 }: ScreenBox, aspect: number, { top, bottom }: Bands) => {
  const halfWidth = (screenX1 - screenX0) / 2 + MARGIN;
  const halfHeight = (screenY1 - screenY0 + 2 * MARGIN) / (1 - top - bottom) / 2;
  return Math.max(halfHeight, halfWidth / aspect);
};

type RelayoutFunction = (isWide: boolean, text: number) => ScreenBox;

/**
 * Keeps the camera framed; call `fit()` every frame, it only acts when the
 * canvas size changes. `relayout(wide, text)` arranges the diorama with text
 * `text` world units tall and returns the box to frame; the text size is
 * solved from the canvas pixels in a few rounds (the box depends on it).
 */
export function createFramer(stage: IsometricStage, relayout: RelayoutFunction) {
  const { canvas, setView } = stage;
  const seen = { width: 0, height: 0 };
  const fit = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width < 1 || height < 1 || (width === seen.width && height === seen.height)) return;
    Object.assign(seen, { width, height });
    const aspect = width / height;
    const isWide = aspect >= PORTRAIT_BELOW;
    const bands = bandsOf(width, height);
    const solve = (text: number) => {
      const box = relayout(isWide, text);
      return { box, half: halfFor(box, aspect, bands) };
    };
    const refineFraming = ({ half }: RefineFramingInput) =>
      solve((1.5 * fontPixels(width, height) * 2 * half) / height);
    // Sprite height = 1.5 × font size; pixels per world unit = h / (2 · half).
    const { box, half } = reduce(range(3), refineFraming, solve(0.4));
    // Centre the box in the band between the HUD and the overlay buttons.
    const screenY = (box.screenY0 + box.screenY1) / 2 - half * (bands.bottom - bands.top);
    const ground = fromScreen((box.screenX0 + box.screenX1) / 2, screenY, 0);
    // The stage widens portrait views by 1.25 / aspect; hand it the half-height that undoes this.
    setView({ x: ground.x, z: ground.z }, isWide ? half : (half * aspect) / 1.25);
  };
  return { fit };
}
