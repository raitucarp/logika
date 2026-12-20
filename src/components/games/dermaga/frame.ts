import { constant, range, reduce } from "lodash-es";
import { match } from "ts-pattern";
import type { TileCoordinate } from "../engine";
import { PLAN, planBox, type Plan } from "./plan";

const SQUARE_ROOT_OF_TWO = Math.SQRT2;
const SQUARE_ROOT_OF_SIX = Math.sqrt(6);
const MARGIN = 0.2;
/** The stage widens views below this aspect; the board moves above the row there too. */
export const TALL_ASPECT = 1.1;
const WIDEN = 1.25;
/** Signs stop growing at this size (CSS px); everything else follows them. */
const SIGN_MAX_PIXELS = 17;

/** World ground point shown at a screen offset (true isometric camera, y up). */
const groundAt = (screenX: number, screenY: number): TileCoordinate => ({
  x: (SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
  z: (-SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
});

/** Canvas px kept free for the title and HUD chips on top and the two buttons at the bottom. */
const bands = (width: number, height: number) => {
  const whenTallTop = () => (width < 500 ? 0.22 * height : 84);
  const otherwiseTop = () => Math.max(96, 0.16 * height);
  return {
    top: match(width)
      .when(constant(width / height < TALL_ASPECT), whenTallTop)
      .otherwise(otherwiseTop),
    foot: width < 500 ? 0.11 * height : 52,
  };
};

/**
 * Layout and camera for a canvas of `width × height` CSS px: the harbour's
 * box fills the canvas between the bands, and the text factor keeps signs
 * at most SIGN_MAX_PX (it settles in a few rounds, since smaller text makes
 * the board narrower). `half` is what `setView` takes (the stage multiplies
 * it by 1.25 / aspect on portrait canvases).
 */
export function viewFor(width: number, height: number, count: number, longest: number) {
  const aspect = width / height;
  const band = bands(width, height);
  const pixelsPerUnit = (plan: Plan) => {
    const box = planBox(plan);
    return Math.min(
      width / (box.screenX1 - box.screenX0 + 2 * MARGIN),
      (height - band.top - band.foot) / (box.screenY1 - box.screenY0 + 2 * MARGIN)
    );
  };
  const first: Plan = { isWide: aspect >= TALL_ASPECT, count, textFactor: 1, longest };
  const refineTextFactor = (plan: Plan) => ({
    ...plan,
    textFactor: Math.min(1, SIGN_MAX_PIXELS / ((PLAN.size.sign * 2) / 3) / pixelsPerUnit(plan)),
  });
  const plan = reduce(range(6), refineTextFactor, first);
  const pixels = pixelsPerUnit(plan);
  const box = planBox(plan);
  const halfHeight = height / (2 * pixels);
  const centerY = (box.screenY0 + box.screenY1) / 2 + (band.top - band.foot) / (2 * pixels);
  const center = groundAt((box.screenX0 + box.screenX1) / 2, centerY);
  return { plan, center, half: aspect < TALL_ASPECT ? (halfHeight * aspect) / WIDEN : halfHeight };
}
