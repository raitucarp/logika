import { find, flatMap, map, range } from "lodash-es";
import { LANDSCAPE_GRID, type Grid } from "./layout";
import type { Measures } from "./measure";
import { planAt, type Plan, type Room } from "./portrait";

/**
 * How the punden is drawn on a canvas: the landscape diorama (labels at their
 * own sizes), or on portrait canvases (aspect < 1.1) the stacked composition
 * whose labels share one size, chosen as the largest text that still lets the
 * whole composition fit between the HUD band and the button band.
 */

export const PORTRAIT_ASPECT = 1.1;
export const MARGIN = 0.25;
/** Screen shares kept free for the HUD chips (top) and the overlay buttons (bottom). */
export const BANDS = { landscape: { top: 0.16, bottom: 0 }, portrait: { top: 0.22, bottom: 0.11 } };

export interface Look {
  portrait: boolean;
  grid: Grid;
  /** World size of a label whose landscape size is `base`. */
  text: (base: number) => number;
  plan: Plan | null;
}

export const LANDSCAPE_LOOK: Look = { portrait: false, grid: LANDSCAPE_GRID, text: (base) => base, plan: null };

/** Target font sizes in CSS px, tried from the largest down. */
const FONTS = [12.5, 12, 11.5, 11, 10.5, 10];
/** Pixels per world unit, tried from the largest (biggest stones) down. */
const SCALES = range(90, 14, -1);

export function fitPortrait(m: Measures, room: Room, cw: number, ch: number): Plan {
  const usable = ch * (1 - BANDS.portrait.top - BANDS.portrait.bottom);
  const planFor = (font: number, ppu: number) => planAt(m, room, (1.5 * font) / ppu, cw / ppu - 2 * MARGIN);
  const fits = ({ font, ppu }: { font: number; ppu: number }) => {
    const b = planFor(font, ppu).box;
    return Math.min(cw / (b.sx1 - b.sx0 + 2 * MARGIN), usable / (b.sy1 - b.sy0 + 2 * MARGIN)) >= ppu;
  };
  const tries = flatMap(FONTS, (font) => map(SCALES, (ppu) => ({ font, ppu })));
  const best = find(tries, fits) ?? { font: 10, ppu: 15 };
  return planFor(best.font, best.ppu);
}

/** Portrait when the canvas is narrower than PORTRAIT_ASPECT; a hidden canvas counts as landscape. */
export const isPortrait = (cw: number, ch: number) => cw > 0 && ch > 0 && cw / ch < PORTRAIT_ASPECT;

export function lookFor(m: Measures, room: Room, cw: number, ch: number): Look {
  if (!isPortrait(cw, ch)) return LANDSCAPE_LOOK;
  const plan = fitPortrait(m, room, cw, ch);
  return { portrait: true, grid: plan.grid, text: () => plan.size, plan };
}
