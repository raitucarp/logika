import { clamp, flatMap, map, max, range, reduce } from "lodash-es";
import type { IsoStage } from "../engine";
import { frameBox, isPhone, isTall, pxPerUnit } from "./frame";
import { makePlan, TEXT, type Dims, type Plan } from "./plan";
import { measure } from "./sprites";
import { fill, slipText } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Picks the text scale for the canvas: the smallest in-world letters reach
 * 14.5 CSS px on wide canvases and 12.2 on phones (a glyph is about 2/3 of a
 * sprite's height), and never grow so large that labels of neighbouring
 * diagonals collide. Call `fit()` every frame; it acts only on resize.
 */

const widest = (texts: string[]) => max(map(texts, (t) => measure(t, TEXT))) ?? 0;

function dimsOf(spec: Spec, labels: Labels): Dims {
  const big = slipText(labels, [spec.cols + 8, spec.rows + 8]);
  const shed = spec.shed ?? [];
  const choices = flatMap(shed, (n) => map([labels.choicePair, labels.choiceFlip, labels.choiceBare], (t) => fill(t, { n })));
  return {
    crate: widest([fill(labels.inkedText, { s: big })]),
    far: map(spec.far ?? [], (f) => measure(`${fill(labels.farSign, { s: slipText(labels, f) })} ✓`, TEXT)),
    plaque: widest([labels.plaqueUndo, labels.plaqueCheck, labels.plaqueChecking, ...choices]),
    shed: shed.length ? widest([labels.shedSign]) : 0,
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(spec: Spec, dims: Dims, w: number, h: number, px: number): Plan {
  const tall = isTall(w, h);
  return reduce(
    range(6),
    (plan: Plan) => makePlan(spec, dims, clamp((1.5 * px) / (TEXT * pxPerUnit(plan.box, w, h)), 0.9, 2.4), tall),
    makePlan(spec, dims, 1, tall)
  );
}

export function createLayout(stage: IsoStage, spec: Spec, labels: Labels, place: (plan: Plan) => void) {
  const seen = { w: 0, h: 0 };
  const dims = dimsOf(spec, labels);
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = stage.canvas;
    if (w <= 0 || h <= 0 || (Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1)) return;
    Object.assign(seen, { w, h });
    const plan = settle(spec, dims, w, h, isPhone(w, h) ? 12.2 : 14.5);
    place(plan);
    frameBox(stage, plan.box, w, h);
  };
  return { fit };
}
