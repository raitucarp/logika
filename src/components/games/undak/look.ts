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
const FALLBACK = { width: 960, height: 600 };

export const isPortrait = (cellWidth: number, cellHeight: number) =>
  cellWidth > 0 && cellHeight > 0 && cellWidth / cellHeight < PORTRAIT_ASPECT;

/** CSS px kept free for the HUD chips (top) and the overlay buttons (bottom). */
export function bandsOf(cellWidth: number, cellHeight: number) {
  if (!isPortrait(cellWidth, cellHeight)) return { top: Math.max(96, 0.16 * cellHeight), bottom: 52 };
  return { top: cellWidth < 500 ? 108 : 84, bottom: 52 };
}

/** Largest font (CSS px) worth trying: 12.5 px on a phone or a 960 px laptop canvas, growing with the canvas. */
const fontCap = (cellWidth: number, cellHeight: number) =>
  isPortrait(cellWidth, cellHeight)
    ? Math.min(16, Math.max(12.5, (12.5 * cellWidth) / 341))
    : Math.min(17, Math.max(12.5, (12.5 * cellWidth) / 960));

export interface Look {
  readonly plan: Plan;
}

interface FitsInput {
  readonly font: number;
  readonly ppu: number;
}

export function fitPlan(measures: Measures, room: Room, cellWidth: number, cellHeight: number): Plan {
  const bands = bandsOf(cellWidth, cellHeight);
  const usable = cellHeight - bands.top - bands.bottom;
  const build = isPortrait(cellWidth, cellHeight) ? tallAt : wideAt;
  const planFor = (font: number, ppu: number) =>
    build(measures, room, (1.5 * font) / ppu, cellWidth / ppu - 2 * MARGIN);
  const fits = ({ font, ppu }: FitsInput) => {
    const box = planFor(font, ppu).box;
    return (
      Math.min(
        cellWidth / (box.screenX1 - box.screenX0 + 2 * MARGIN),
        usable / (box.screenY1 - box.screenY0 + 2 * MARGIN)
      ) >= ppu
    );
  };
  const cap = fontCap(cellWidth, cellHeight);
  const createFont = (index: number) => cap - index / 2;
  const fonts = map(range(0, Math.floor((cap - 10) * 2) + 1), createFont);
  const createTry = (font: number) => {
    const createFontTry = (ppu: number) => ({ font, ppu });
    return map(range(Math.round(cellHeight / 4), 14, -1), createFontTry);
  };
  const tries = flatMap(fonts, createTry);
  const best = find(tries, fits) ?? { font: 10, ppu: 15 };
  return planFor(best.font, best.ppu);
}

export function lookFor(measures: Measures, room: Room, width: number, height: number): Look {
  const [cellWidth, cellHeight] = width > 0 && height > 0 ? [width, height] : [FALLBACK.width, FALLBACK.height];
  const plan = fitPlan(measures, room, cellWidth, cellHeight);
  return { plan };
}

/** Canvas sizes that share a layout (a new key rebuilds the hill). */
export const layoutKey = (cellWidth: number, cellHeight: number) =>
  `${isPortrait(cellWidth, cellHeight)}:${Math.round(cellWidth / 40)}:${Math.round(cellHeight / 40)}`;
