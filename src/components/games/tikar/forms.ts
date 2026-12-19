import { find, flatMap, map, maxBy, range } from "lodash-es";
import { match } from "ts-pattern";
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
  readonly width: number;
  readonly height: number;
  /** Bands kept free, CSS px. */
  readonly top: number;
  readonly bottom: number;
  /** Smallest glyph height wanted on the reference canvas, CSS px. */
  readonly minPx: number;
}

export const FORMS: Record<Form, FormSpec> = {
  phone: { width: 341, height: 512, top: 108, bottom: 54, minPx: 12.5 },
  tablet: { width: 709, height: 887, top: 86, bottom: 54, minPx: 15 },
  wide: { width: 960, height: 600, top: 100, bottom: 54, minPx: 12.5 },
};

/** Margin around the framed content, screen units. */
export const MARGIN = 0.2;

export const formOf = (width: number, height: number): Form =>
  match(width)
    .when(() => width / Math.max(1, height) >= 1.1, () => "wide" as const)
    .when(() => width < 500, () => "phone" as const)
    .otherwise(() => "tablet" as const);

/** Shares of the canvas height under the HUD chips and above the buttons. */
export const bandsOf = (width: number, height: number) => {
  const form = FORMS[formOf(width, height)];
  const h = Math.max(1, height);
  return { hud: form.top / h, foot: form.bottom / h };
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
function bestAt(form: Form, n: number, textRatios: TextRatios, u: number): Plan {
  const { width, height } = FORMS[form];
  const parts = flatMap([0, 1], (slide) => map([false, true], (isSplit) => loomPart(n, textRatios, u, slide, isSplit)));
  const plans =
    form === "wide"
      ? flatMap(parts, (part) => flatMap(ANCHORS, (anchor) => map(ANCHORS, (otherAnchor) => arrangeWide(part, textRatios, [anchor, otherAnchor]))))
      : map(parts, (part) => arrangeTall(part, textRatios));
  return maxBy(plans, (plan) => fontPx(plan, width, height)) ?? plans[0];
}

/** The arrangement with the smallest text that still reaches the form's glyph height (coarse, then fine steps). */
export function solve(form: Form, n: number, textRatios: TextRatios): Plan {
  const { width, height, minPx } = FORMS[form];
  const px = (plan: Plan) => fontPx(plan, width, height);
  const coarse = map(range(4, 31), (c) => bestAt(form, n, textRatios, c / 20));
  // Out of reach (very wide plates): settle just under the best the canvas allows.
  const goal = Math.min(minPx, px(maxBy(coarse, px) ?? coarse[0]) - 0.15);
  const hit = find(coarse, (plan) => px(plan) >= goal) ?? coarse[0];
  const fine = map(range(4, -1, -1), (index) => (hit.u <= 0.2 ? hit : bestAt(form, n, textRatios, hit.u - index / 100)));
  return find(fine, (plan) => px(plan) >= goal) ?? hit;
}
