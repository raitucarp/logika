import { find, map, maxBy, range } from "lodash-es";
import { GLYPH, planPortrait, TIGHT, type Plan, type TextRatios } from "./portrait";

/** Picks the phone layout's text size against a reference phone canvas and its bands. */

/** Reference phone canvas (CSS px) and its bands: HUD chips on top, round buttons at the bottom. */
export const PHONE = { width: 341, height: 512, hud: 0.22, foot: 0.12, margin: 0.2 };
/** CSS px the HUD chips take at the top of a phone canvas (two rows of chips). */
export const HUD_PX = 108;
const MIN_PX = 12.5;

/** Share of the canvas height under the HUD chips. */
export const hudShare = (height: number) => Math.max(PHONE.hud, HUD_PX / Math.max(1, height));

/** CSS px of the smallest glyphs of a plan when framed on a phone canvas `width × height`. */
export function fontPx({ box, u, plate }: Plan, width = PHONE.width, height = PHONE.height) {
  const hud = hudShare(height);
  const w = box.sx1 - box.sx0 + 2 * PHONE.margin;
  const h = box.sy1 - box.sy0 + 2 * PHONE.margin;
  const ppu = Math.min(width / w, (height * (1 - hud - PHONE.foot)) / h);
  return Math.min(u * GLYPH, plate * TIGHT.glyph) * ppu;
}

/** Best of the name placements at text size `u`. */
const bestAt = (n: number, t: TextRatios, u: number) => maxBy(map([0, 0.5, 1], (slide) => planPortrait(n, t, u, slide)), fontPx) as Plan;

/** The phone layout with the smallest text size that reads at 12 CSS px on the reference canvas (coarse, then fine steps). */
export function solvePortrait(n: number, t: TextRatios): Plan {
  const coarse = map(range(6, 31), (c) => bestAt(n, t, c / 20));
  // Out of reach (very wide plates): settle just under the best the canvas allows.
  const goal = Math.min(MIN_PX, fontPx(maxBy(coarse, fontPx) as Plan) - 0.15);
  const hit = find(coarse, (p) => fontPx(p) >= goal) as Plan;
  const fine = map(range(4, -1, -1), (k) => (hit.u <= 0.3 ? hit : bestAt(n, t, hit.u - k / 100)));
  return find(fine, (p) => fontPx(p) >= goal) ?? hit;
}
