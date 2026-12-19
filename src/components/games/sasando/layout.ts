import { filter, flatMap, map, max, maxBy, minBy, some, uniq } from "lodash-es";
import type { IsoStage } from "../engine";
import { applyView, isTall, viewFor } from "./frame";
import { pictureOf } from "./picture";
import { makePlan, MIN_SIZE, SIZE, type Dims, type Plan } from "./plan";
import { samplesOf } from "./samples";
import { measure } from "./sprites";
import { plaquesOf } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Picks the arrangement for the canvas: label rows in one line, split in
 * two staggered sub-rows when the strings stand too close, or (phones) no
 * rows at all, the pitches then read on the note board. The text scale
 * grows until the smallest in-world text is at least 14 CSS px (12 on
 * phones). Call `fit()` every frame; it only acts when the canvas size changes.
 */

const widest = (texts: string[], size: number) => max(map(uniq(texts.filter(Boolean)), (text) => measure(text, size))) ?? 0;

export function dimsOf(spec: Spec, labels: Labels): Dims {
  const { steps } = spec;
  const pics = flatMap(steps, (step) => map(samplesOf(spec, step), (state) => pictureOf(labels, step, state)));
  const W = max(map(steps, "turns")) ?? 6;
  return {
    W,
    row: widest(flatMap(pics, ({ rowTop, rowBottom }) => [...rowTop, ...rowBottom]), SIZE.row),
    ruler: widest(flatMap(pics, ({ ruler }) => map(ruler, "text")), SIZE.ruler),
    index: widest(map(Array.from({ length: W }), (_, index) => String(index)), SIZE.index),
    line: widest(flatMap(pics, ({ lines, slab }) => [...map(lines, "text"), slab?.text ?? ""]), SIZE.line),
    legend: widest(flatMap(pics, "legend"), SIZE.legend),
    legendRows: max(map(pics, ({ legend }) => legend.length)) ?? 1,
    plaques: map(steps, (step) => map(plaquesOf(labels, step), ({ text, isBreak }) => ({ w: measure(text, SIZE.plaque), isBreak: !!isBreak }))),
    isBottom: some(pics, ({ rowBottom }) => rowBottom.length > 0),
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dims: Dims, choice: { readonly isTall: boolean; readonly subs: 0 | 1 | 2 }, width: number, height: number, px: number) {
  const step = (k: number, left: number): { plan: Plan; text: number } => {
    const plan = makePlan(dims, { ...choice, k });
    const ppu = viewFor(plan.box, width, height).ppu;
    const need = (px * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= k ? { plan, text: (MIN_SIZE * k * ppu) / 1.5 } : step(Math.max(k, need * 1.04), left - 1);
  };
  return step(1, 16);
}

export function createLayout(stage: IsoStage, dims: Dims, place: (plan: Plan) => void) {
  const seen = { w: 0, h: 0 };
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = stage.canvas;
    if (w <= 0 || h <= 0 || (Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1)) return;
    Object.assign(seen, { w, h });
    const isCurrentlyTall = isTall(w, h);
    const px = isCurrentlyTall && w < 500 ? 12 : 14;
    const tries = map(isCurrentlyTall ? ([1, 2, 0] as const) : ([1, 2] as const), (subs) => settle(dims, { isTall: isCurrentlyTall, subs }, w, h, px));
    // Of the arrangements that reach the size, the one that needs the least enlarging (the first on a tie).
    const plan = (minBy(filter(tries, ({ text }) => text >= px - 0.05), "plan.k") ?? maxBy(tries, "text") ?? tries[0]).plan;
    place(plan);
    applyView(stage, viewFor(plan.box, w, h), w, h);
  };
  return { fit };
}
