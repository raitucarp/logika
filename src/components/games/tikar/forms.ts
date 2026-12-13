import { find, flatMap, map, maxBy, range } from "lodash-es";
import type { Plan } from "./panels";
import { GLYPH, loomPart, TIGHT, type TextRatios } from "./plan";
import { arrangeTall } from "./tall";
import { ANCHORS, arrangeWide } from "./wide";

/**
 * Screen shapes the yard is laid out for, their free bands (CSS px: HUD chips
 * on top, round buttons at the bottom) and the text size that reads well on a
 * reference canvas of each shape.
 */

export type Form = "phone" | "tablet" | "wide";

interface FormSpec {
  /** Reference canvas, CSS px. */
  width: number;
  height: number;
  /** Bands kept free, CSS px. */
  top: number;
  bottom: number;
  /** Smallest glyph height wanted on the reference canvas, CSS px. */
  minPx: number;
}

export const FORMS: Record<Form, FormSpec> = {
  phone: { width: 341, height: 512, top: 108, bottom: 54, minPx: 12.5 },
  tablet: { width: 709, height: 887, top: 86, bottom: 54, minPx: 15 },
  wide: { width: 960, height: 600, top: 100, bottom: 54, minPx: 12.5 },
};

/** Margin around the framed content, screen units. */
export const MARGIN = 0.2;

export const formOf = (width: number, height: number): Form =>
  width / Math.max(1, height) >= 1.1 ? "wide" : width < 500 ? "phone" : "tablet";

/** Shares of the canvas height under the HUD chips and above the buttons. */
export const bandsOf = (width: number, height: number) => {
  const f = FORMS[formOf(width, height)];
  const h = Math.max(1, height);
  return { hud: f.top / h, foot: f.bottom / h };
};

/** CSS px of the smallest glyphs of a plan framed on a `width × height` canvas. */
export function fontPx({ box, u, plate }: Plan, width: number, height: number) {
  const { hud, foot } = bandsOf(width, height);
  const w = box.sx1 - box.sx0 + 2 * MARGIN;
  const h = box.sy1 - box.sy0 + 2 * MARGIN;
  const ppu = Math.min(width / w, (height * (1 - hud - foot)) / h);
  return Math.min(u * GLYPH, plate * TIGHT.glyph) * ppu;
}

/** Best arrangement at text size `u` (name slides and line breaks; panel anchors on wide screens). */
function bestAt(form: Form, n: number, t: TextRatios, u: number): Plan {
  const { width, height } = FORMS[form];
  const parts = flatMap([0, 1], (slide) => map([false, true], (split) => loomPart(n, t, u, slide, split)));
  const plans =
    form === "wide"
      ? flatMap(parts, (p) => flatMap(ANCHORS, (a) => map(ANCHORS, (b) => arrangeWide(p, t, [a, b]))))
      : map(parts, (p) => arrangeTall(p, t));
  return maxBy(plans, (p) => fontPx(p, width, height)) as Plan;
}

/** The arrangement with the smallest text that still reaches the form's glyph height (coarse, then fine steps). */
export function solve(form: Form, n: number, t: TextRatios): Plan {
  const { width, height, minPx } = FORMS[form];
  const px = (p: Plan) => fontPx(p, width, height);
  const coarse = map(range(4, 31), (c) => bestAt(form, n, t, c / 20));
  // Out of reach (very wide plates): settle just under the best the canvas allows.
  const goal = Math.min(minPx, px(maxBy(coarse, px) as Plan) - 0.15);
  const hit = find(coarse, (p) => px(p) >= goal) as Plan;
  const fine = map(range(4, -1, -1), (k) => (hit.u <= 0.2 ? hit : bestAt(form, n, t, hit.u - k / 100)));
  return find(fine, (p) => px(p) >= goal) ?? hit;
}
