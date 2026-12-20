import { constant, find, flatMap, map, maxBy, range } from "lodash-es";
import { match } from "ts-pattern";
import type { Plan } from "./panels";
import { GLYPH, loomPart, TIGHT, type TextRatios } from "./plan";
import { arrangeTall } from "./tall";
import { ANCHORS, arrangeWide } from "./wide";
import type { LoomPart } from "./plan";
import type { Anchor } from "./wide";

/**
 * Screen shapes the yard is laid out for, their free bands (CSS px: HUD chips
 * on top, round buttons at the bottom) and the text size that reads well on a
 * reference canvas of each shape.
 */

export type Form = "phone" | "tablet" | "wide";

interface FormSpecification {
  /** Reference canvas, CSS px. */
  readonly width: number;
  readonly height: number;
  /** Bands kept free, CSS px. */
  readonly top: number;
  readonly bottom: number;
  /** Smallest glyph height wanted on the reference canvas, CSS px. */
  readonly minPixels: number;
}

export const FORMS: Record<Form, FormSpecification> = {
  phone: { width: 341, height: 512, top: 108, bottom: 54, minPixels: 12.5 },
  tablet: { width: 709, height: 887, top: 86, bottom: 54, minPixels: 15 },
  wide: { width: 960, height: 600, top: 100, bottom: 54, minPixels: 12.5 },
};

/** Margin around the framed content, screen units. */
export const MARGIN = 0.2;

const whenWide = () => "wide" as const;
const whenPhone = () => "phone" as const;
const otherwiseTablet = () => "tablet" as const;

export const formOf = (width: number, height: number): Form => {
  const isWideCanvas = () => width / Math.max(1, height) >= 1.1;
  return match(width)
    .when(isWideCanvas, whenWide)
    .when(constant(width < 500), whenPhone)
    .otherwise(otherwiseTablet);
};

/** Shares of the canvas height under the HUD chips and above the buttons. */
export const bandsOf = (width: number, height: number) => {
  const form = FORMS[formOf(width, height)];
  const safeHeight = Math.max(1, height);
  return { hud: form.top / safeHeight, foot: form.bottom / safeHeight };
};

/** CSS px of the smallest glyphs of a plan framed on a `width × height` canvas. */
export function fontPixels({ box, textSize, plate }: Plan, width: number, height: number) {
  const { hud, foot } = bandsOf(width, height);
  const otherWidth = box.screenX1 - box.screenX0 + 2 * MARGIN;
  const otherHeight = box.screenY1 - box.screenY0 + 2 * MARGIN;
  const ppu = Math.min(width / otherWidth, (height * (1 - hud - foot)) / otherHeight);
  return Math.min(textSize * GLYPH, plate * TIGHT.glyph) * ppu;
}

/** Best arrangement at text size `u` (name slides and line breaks; panel anchors on wide screens). */
function bestAt(form: Form, memberCount: number, textRatios: TextRatios, textSize: number): Plan {
  const { width, height } = FORMS[form];
  const createPart = (slide: number) => {
    const createLoomPart = (isSplit: boolean) => loomPart(memberCount, textRatios, textSize, slide, isSplit);
    return map([false, true], createLoomPart);
  };
  const parts = flatMap([0, 1], createPart);
  const arrangePartAtAnchors = (part: LoomPart) => {
    const arrangeAtAnchor = (anchor: Anchor) => {
      const arrangeAtAnchorPair = (otherAnchor: Anchor) => arrangeWide(part, textRatios, [anchor, otherAnchor]);
      return map(ANCHORS, arrangeAtAnchorPair);
    };
    return flatMap(ANCHORS, arrangeAtAnchor);
  };
  const arrangePartTall = (part: LoomPart) => arrangeTall(part, textRatios);
  const plans = form === "wide" ? flatMap(parts, arrangePartAtAnchors) : map(parts, arrangePartTall);
  const readFontPixels = (plan: Plan) => fontPixels(plan, width, height);
  return maxBy(plans, readFontPixels) ?? plans[0];
}

/** The arrangement with the smallest text that still reaches the form's glyph height (coarse, then fine steps). */
export function solve(form: Form, memberCount: number, textRatios: TextRatios): Plan {
  const { width, height, minPixels } = FORMS[form];
  const pixels = (plan: Plan) => fontPixels(plan, width, height);
  const solveCoarseSize = (index: number) => bestAt(form, memberCount, textRatios, index / 20);
  const coarse = map(range(4, 31), solveCoarseSize);
  // Out of reach (very wide plates): settle just under the best the canvas allows.
  const goal = Math.min(minPixels, pixels(maxBy(coarse, pixels) ?? coarse[0]) - 0.15);
  const isPixelsAboveGoal = (plan: Plan) => pixels(plan) >= goal;
  const hit = find(coarse, isPixelsAboveGoal) ?? coarse[0];
  const solveFineSize = (index: number) =>
    hit.textSize <= 0.2 ? hit : bestAt(form, memberCount, textRatios, hit.textSize - index / 100);
  const fine = map(range(4, -1, -1), solveFineSize);
  return find(fine, isPixelsAboveGoal) ?? hit;
}
