import { compact, find, flatMap, map, max, maxBy, uniq } from "lodash-es";
import type { IsoStage } from "../engine";
import { applyView, isTall, viewFor } from "./frame";
import { makePlan, MIN_SIZE, SIZE, type Dims, type Plan } from "./plan";
import { plankTexts } from "./planks";
import { gridHeight, type Expanded } from "./rounds";
import { measure } from "./sprites";
import { boardText, listHead, valueText } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Picks the arrangement for the canvas: wide canvases try the firing sheet
 * beside the cannon row and in front of it, tall ones only in front. The
 * text scale grows until the smallest in-world text reaches 14 CSS px (12 on
 * phones). Call `fit()` every frame; it only acts when the canvas changes.
 */

const widest = (texts: string[], size: number) => max(map(uniq(texts), (t) => measure(t, size))) ?? 0;

function dimsOf(spec: Spec, labels: Labels, ex: Expanded): Dims {
  const w = spec.cannons;
  const start = spec.start ?? 1;
  const salvos = flatMap(ex.rounds, (r) => (r.kind === "salvo" ? [r] : []));
  const heads = [
    labels.headRecord,
    labels.headSent,
    ...flatMap(ex.lists, (l) => [l.diagHead, ...map(l.rows, (_, i) => listHead(labels, l, i))]),
  ];
  const values = compact(flatMap(salvos, (r) => map(r.want, (_, i) => valueText(labels, r.source, i))));
  const lines = flatMap(ex.rounds, (r) => {
    const t = boardText(labels, r, ex.lists);
    return [measure(t.title, SIZE.title), measure(t.big, SIZE.big), measure(t.sub, SIZE.sub)];
  });
  return {
    w,
    rows: max(map(salvos, (r) => gridHeight(r.grid, ex.lists))) ?? 1,
    head: widest(heads, SIZE.head),
    num: Math.max(measure(String(start + w - 1), SIZE.num), measure(String(start + w - 1), SIZE.head)),
    val: values.length > 0 ? widest(values, SIZE.val) : 0,
    board: max(lines) ?? 0,
    planks: map(ex.rounds, (r) => map(plankTexts(labels, r), (texts) => widest(texts, SIZE.button))),
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dims: Dims, beside: boolean, w: number, h: number, px: number) {
  const tight = isTall(w, h);
  const step = (k: number, left: number): { plan: Plan; text: number } => {
    const plan = makePlan(dims, { k, beside, compact: tight });
    const ppu = viewFor(plan.box, w, h).ppu;
    const need = (px * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= k ? { plan, text: (MIN_SIZE * k * ppu) / 1.5 } : step(Math.max(k, need * 1.04), left - 1);
  };
  return step(1, 24);
}

export function createLayout(stage: IsoStage, spec: Spec, labels: Labels, ex: Expanded, place: (plan: Plan) => void) {
  const seen = { w: 0, h: 0 };
  const dims = dimsOf(spec, labels, ex);
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = stage.canvas;
    if (w <= 0 || h <= 0 || (Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1)) return;
    Object.assign(seen, { w, h });
    const tall = isTall(w, h);
    const px = tall && w < 500 ? 12 : 14;
    const tries = map(tall ? [false] : [true, false], (beside) => settle(dims, beside, w, h, px));
    // Prefer the first arrangement whose text is large enough, else the one with the largest text.
    const plan = (find(tries, (t) => t.text >= px - 0.05) ?? maxBy(tries, "text") ?? tries[0]).plan;
    place(plan);
    applyView(stage, viewFor(plan.box, w, h), w, h);
  };
  return { fit };
}
