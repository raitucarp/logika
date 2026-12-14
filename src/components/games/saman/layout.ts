import { flatMap, map, max, maxBy, range, uniq } from "lodash-es";
import type { IsoStage } from "../engine";
import { applyView, isTall, viewFor } from "./frame";
import { makePlan, MIN_SIZE, SIZE, type Dims, type Plan, type PlanChoice } from "./plan";
import type { RoundInfo } from "./round";
import { measure } from "./sprites";
import { boardText } from "./text";
import type { Labels } from "./types";

/**
 * Picks the arrangement for the canvas and the round: wide canvases try the
 * board beside the rows and below them, tall ones stack it below and stagger
 * crowded labels. The text scale grows until the smallest in-world text
 * reaches 14 CSS px (12 on phones); the arrangement whose pieces come out
 * largest wins. Call `fit(round)` every frame; it only acts when the canvas
 * or the round's rows and texts change.
 */

const widest = (texts: string[], size: number) => max(map(uniq(texts), (t) => measure(t, size))) ?? 0;

function dimsOf(labels: Labels, r: RoundInfo): Dims {
  const f = { dancers: r.spec.dancers, mats: r.spec.mats, assign: {} };
  const texts = map(r.spec.kind === "balik" ? range(r.spec.mats.length + 1) : [0], (i) => boardText(r, labels, f, i));
  return {
    name: widest(map(r.spec.dancers, r.label), SIZE.name),
    mat: widest(map(r.spec.mats, r.label), SIZE.mat),
    board: Math.max(widest(map(texts, "title"), SIZE.title), widest(flatMap(texts, (t) => [t.sub, t.count]), SIZE.line)),
    button: widest([labels.tepukSign, labels.tolakSign], SIZE.button),
    dancers: r.spec.dancers.length,
    mats: r.spec.mats.length,
    endless: !!r.spec.endless,
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dims: Dims, choice: PlanChoice, w: number, h: number, px: number): { plan: Plan; ppu: number } {
  const step = (k: number, left: number): { plan: Plan; ppu: number } => {
    const plan = makePlan(dims, { ...choice, k });
    const ppu = viewFor(plan.box, w, h).ppu;
    const need = (px * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= k * 1.01 ? { plan, ppu } : step(Math.max(k, need * 1.04), left - 1);
  };
  return step(1, 6);
}

const keyOf = (d: Dims) => JSON.stringify(d);

export function createLayout(stage: IsoStage, labels: Labels, infos: RoundInfo[], place: (plan: Plan) => void) {
  const seen = { w: 0, h: 0, key: "" };
  const dims = map(infos, (r) => dimsOf(labels, r));
  const fit = (round: number) => {
    const { clientWidth: w, clientHeight: h } = stage.canvas;
    const d = dims[round] ?? dims[0];
    const key = keyOf(d);
    if (w <= 0 || h <= 0 || (Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1 && key === seen.key)) return;
    Object.assign(seen, { w, h, key });
    const tall = isTall(w, h);
    const px = tall && w < 500 ? 12 : 14;
    const choices: PlanChoice[] = tall
      ? [{ k: 1, stagger: true, below: true }]
      : [
          { k: 1, stagger: false, below: false },
          { k: 1, stagger: false, below: true },
        ];
    const best = maxBy(map(choices, (c) => settle(d, c, w, h, px)), "ppu") ?? settle(d, choices[0], w, h, px);
    place(best.plan);
    applyView(stage, viewFor(best.plan.box, w, h), w, h);
  };
  return { fit };
}
