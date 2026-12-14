import { find, map, max, maxBy, range, uniq } from "lodash-es";
import type { IsoStage } from "../engine";
import { applyView, isTall, viewFor } from "./frame";
import { makePlan, MIN_SIZE, SIZE, type Dims, type Plan } from "./plan";
import { totalSlots } from "./slots";
import { measure } from "./sprites";
import { fill, plaquesOf, slotTexts } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Picks the arrangement for the canvas: as many slots as fit while the
 * smallest in-world text stays at least 14 CSS px (12 on phones); when not
 * every slot fits, the window pages. The text scale grows until that size is
 * reached. Call `fit()` every frame; it only acts when the canvas size changes.
 */

const widest = (texts: string[], size: number) => max(map(uniq(texts), (t) => measure(t, size))) ?? 0;

function dimsOf(spec: Spec, labels: Labels): Dims {
  const isles = [fill(labels.islandSign, { island: labels.islandA, set: spec.a.set }), fill(labels.islandSign, { island: labels.islandB, set: spec.b.set })];
  return {
    label: widest(slotTexts(labels, spec), SIZE.label),
    island: widest(isles, SIZE.island),
    plaques: map(spec.steps, (s) => map(plaquesOf(labels, spec, s), (p) => measure(p.text, SIZE.plaque))),
    arrow: widest([labels.pagePrev, labels.pageNext], SIZE.arrow),
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dims: Dims, choice: { tall: boolean; w: number; paged: boolean }, w: number, h: number, px: number) {
  const step = (k: number, left: number): { plan: Plan; text: number } => {
    const plan = makePlan(dims, { ...choice, k });
    const ppu = viewFor(plan.box, w, h).ppu;
    const need = (px * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= k ? { plan, text: (MIN_SIZE * k * ppu) / 1.5 } : step(Math.max(k, need * 1.04), left - 1);
  };
  return step(1, 8);
}

export function createLayout(stage: IsoStage, spec: Spec, labels: Labels, place: (plan: Plan) => void) {
  const seen = { w: 0, h: 0 };
  const dims = dimsOf(spec, labels);
  const total = totalSlots(spec);
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = stage.canvas;
    if (w <= 0 || h <= 0 || (Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1)) return;
    Object.assign(seen, { w, h });
    const tall = isTall(w, h);
    const px = tall && w < 500 ? 12 : 14;
    const most = Math.min(total, tall ? 5 : total);
    const windows = uniq([most, ...range(most - 1, Math.min(3, most) - 1, -1)]);
    const tries = map(windows, (win) => settle(dims, { tall, w: win, paged: win < total }, w, h, px));
    const plan = (find(tries, (t) => t.text >= px - 0.05) ?? maxBy(tries, "text") ?? tries[0]).plan;
    place(plan);
    applyView(stage, viewFor(plan.box, w, h), w, h);
  };
  return { fit };
}
