import { map, max, range, uniq } from "lodash-es";
import type { IsoStage } from "../engine";
import { applyView, isTall, viewFor } from "./frame";
import { makePlan, MIN_SIZE, SIZE, type Dims, type Plan } from "./plan";
import { measure } from "./sprites";
import { nextText, num, orderText } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Picks the arrangement for the canvas (board beside or below the garden)
 * and grows the text scale until the smallest in-world text is at least
 * 14 CSS px (12 on phones). Call `fit()` every frame; it only acts when the
 * canvas size changes.
 */

const widest = (texts: string[], size: number) => max(map(uniq(texts), (text) => measure(text, size))) ?? 0;

function dimsOf(spec: Spec, labels: Labels): Dims {
  const { axisLeaves, axisWater, ravineSign, boardTitle, boardDone } = labels;
  const { orders } = spec;
  const nums = map([...range(spec.window.a[0], spec.window.a[1] + 1), ...range(spec.window.b[0], spec.window.b[1] + 1)], num);
  return {
    axisNum: widest(nums, SIZE.axis),
    leaves: widest([axisLeaves], SIZE.sign),
    water: widest([axisWater], SIZE.sign),
    ravine: widest([ravineSign], SIZE.sign),
    title: widest([boardTitle], SIZE.title),
    order: widest([...map(orders, (order) => orderText(labels, order)), boardDone], SIZE.order),
    next: widest(map(range(0, orders.length + 1), (index) => nextText(labels, orders, index)), SIZE.next),
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(spec: Spec, dims: Dims, isTall: boolean, width: number, height: number, px: number): Plan {
  const step = (k: number, left: number): Plan => {
    const plan = makePlan(spec, dims, k, isTall);
    const ppu = viewFor(plan.box, width, height).ppu;
    const need = (px * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= k ? plan : step(Math.max(k, need * 1.04), left - 1);
  };
  return step(1, 8);
}

export function createLayout(stage: IsoStage, spec: Spec, labels: Labels, place: (plan: Plan) => void) {
  const seen = { w: 0, h: 0 };
  const dims = dimsOf(spec, labels);
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = stage.canvas;
    if (w <= 0 || h <= 0 || (Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1)) return;
    Object.assign(seen, { w, h });
    const isCurrentlyTall = isTall(w, h);
    const plan = settle(spec, dims, isCurrentlyTall, w, h, isCurrentlyTall && w < 500 ? 12 : 14);
    place(plan);
    applyView(stage, viewFor(plan.box, w, h), w, h);
  };
  return { fit };
}
