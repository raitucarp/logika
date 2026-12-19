import { range, reduce } from "lodash-es";
import { match } from "ts-pattern";
import type { TileCoord } from "../engine";
import { PLAN, planBox, type Plan } from "./plan";

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);
const MARGIN = 0.2;
/** The stage widens views below this aspect; the board moves above the row there too. */
export const TALL_ASPECT = 1.1;
const WIDEN = 1.25;
/** Signs stop growing at this size (CSS px); everything else follows them. */
const SIGN_MAX_PX = 17;

/** World ground point shown at a screen offset (true isometric camera, y up). */
const groundAt = (sx: number, sy: number): TileCoord => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

/** Canvas px kept free for the title and HUD chips on top and the two buttons at the bottom. */
const bands = (width: number, height: number) => ({
  top: match(width)
    .when(() => width / height < TALL_ASPECT, () => width < 500 ? 0.22 * height : 84)
    .otherwise(() => Math.max(96, 0.16 * height)),
  foot: width < 500 ? 0.11 * height : 52,
});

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
  const pxPerUnit = (plan: Plan) => {
    const box = planBox(plan);
    return Math.min(width / (box.sx1 - box.sx0 + 2 * MARGIN), (height - band.top - band.foot) / (box.sy1 - box.sy0 + 2 * MARGIN));
  };
  const first: Plan = { isWide: aspect >= TALL_ASPECT, count, f: 1, longest };
  const plan = reduce(range(6), (plan) => ({ ...plan, f: Math.min(1, SIGN_MAX_PX / ((PLAN.size.sign * 2) / 3) / pxPerUnit(plan)) }), first);
  const px = pxPerUnit(plan);
  const box = planBox(plan);
  const halfV = height / (2 * px);
  const cy = (box.sy0 + box.sy1) / 2 + (band.top - band.foot) / (2 * px);
  const center = groundAt((box.sx0 + box.sx1) / 2, cy);
  return { plan, center, half: aspect < TALL_ASPECT ? (halfV * aspect) / WIDEN : halfV };
}
