import { find, flatMap, map, range } from "lodash-es";
import type { Room } from "./layout";
import type { Measures } from "./measure";
import type { Plan } from "./plan";
import { tallAt } from "./portrait";
import { wideAt } from "./wide";

/**
 * How the punden is drawn on a canvas: the tall composition on portrait
 * canvases (aspect < 1.1), the wide one otherwise. Every label has the same
 * size, from the canvas's real pixels: the largest text (up to a cap that
 * grows with the canvas) that still lets the composition fit between the HUD
 * band and the button band, then the largest pieces.
 */

export const PORTRAIT_ASPECT = 1.1;
export const MARGIN = 0.25;
/** A canvas not laid out yet is planned as a small laptop canvas. */
const FALLBACK = { cw: 960, ch: 600 };

export const isPortrait = (cw: number, ch: number) => cw > 0 && ch > 0 && cw / ch < PORTRAIT_ASPECT;

/** CSS px kept free for the HUD chips (top) and the overlay buttons (bottom). */
export function bandsOf(cw: number, ch: number) {
  if (!isPortrait(cw, ch)) return { top: Math.max(96, 0.16 * ch), bottom: 52 };
  return { top: cw < 500 ? 108 : 84, bottom: 52 };
}

/** Largest font (CSS px) worth trying: 12.5 px on a phone or a 960 px laptop canvas, growing with the canvas. */
const fontCap = (cw: number, ch: number) => (isPortrait(cw, ch) ? Math.min(16, Math.max(12.5, (12.5 * cw) / 341)) : Math.min(17, Math.max(12.5, (12.5 * cw) / 960)));

export interface Look {
  readonly plan: Plan;
}

export function fitPlan(measures: Measures, room: Room, cw: number, ch: number): Plan {
  const bands = bandsOf(cw, ch);
  const usable = ch - bands.top - bands.bottom;
  const build = isPortrait(cw, ch) ? tallAt : wideAt;
  const planFor = (font: number, ppu: number) => build(measures, room, (1.5 * font) / ppu, cw / ppu - 2 * MARGIN);
  const fits = ({ font, ppu }: { readonly font: number; readonly ppu: number }) => {
    const box = planFor(font, ppu).box;
    return Math.min(cw / (box.sx1 - box.sx0 + 2 * MARGIN), usable / (box.sy1 - box.sy0 + 2 * MARGIN)) >= ppu;
  };
  const cap = fontCap(cw, ch);
  const fonts = map(range(0, Math.floor((cap - 10) * 2) + 1), (index) => cap - index / 2);
  const tries = flatMap(fonts, (font) => map(range(Math.round(ch / 4), 14, -1), (ppu) => ({ font, ppu })));
  const best = find(tries, fits) ?? { font: 10, ppu: 15 };
  return planFor(best.font, best.ppu);
}

export function lookFor(measures: Measures, room: Room, width: number, height: number): Look {
  const [cw, ch] = width > 0 && height > 0 ? [width, height] : [FALLBACK.cw, FALLBACK.ch];
  const plan = fitPlan(measures, room, cw, ch);
  return { plan };
}

/** Canvas sizes that share a layout (a new key rebuilds the hill). */
export const layoutKey = (cw: number, ch: number) => `${isPortrait(cw, ch)}:${Math.round(cw / 40)}:${Math.round(ch / 40)}`;
