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

const widest = (texts: string[], size: number) => max(map(uniq(texts), (t) => measure(t, size))) ?? 0;

function dimsOf(spec: Spec, labels: Labels): Dims {
  const nums = map([...range(spec.window.a[0], spec.window.a[1] + 1), ...range(spec.window.b[0], spec.window.b[1] + 1)], num);
  return {
    axisNum: widest(nums, SIZE.axis),
    leaves: widest([labels.axisLeaves], SIZE.sign),
    water: widest([labels.axisWater], SIZE.sign),
    ravine: widest([labels.ravineSign], SIZE.sign),
    title: widest([labels.boardTitle], SIZE.title),
    order: widest([...map(spec.orders, (o) => orderText(labels, o)), labels.boardDone], SIZE.order),
    next: widest(map(range(0, spec.orders.length + 1), (i) => nextText(labels, spec.orders, i)), SIZE.next),
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(spec: Spec, dims: Dims, tall: boolean, w: number, h: number, px: number): Plan {
  const step = (k: number, left: number): Plan => {
    const plan = makePlan(spec, dims, k, tall);
    const ppu = viewFor(plan.box, w, h).ppu;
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
    const tall = isTall(w, h);
    const plan = settle(spec, dims, tall, w, h, tall && w < 500 ? 12 : 14);
    place(plan);
    applyView(stage, viewFor(plan.box, w, h), w, h);
  };
  return { fit };
}
