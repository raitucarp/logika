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

const widest = (texts: string[], size: number) => max(map(uniq(texts), (text) => measure(text, size))) ?? 0;

function dimsOf(labels: Labels, round: RoundInfo): Dims {
  const { spec, label } = round;
  const { tepukSign, tolakSign } = labels;
  const f = { dancers: spec.dancers, mats: spec.mats, assign: {} };
  const texts = map(spec.kind === "balik" ? range(spec.mats.length + 1) : [0], (index) => boardText(round, labels, f, index));
  return {
    name: widest(map(spec.dancers, label), SIZE.name),
    mat: widest(map(spec.mats, label), SIZE.mat),
    board: Math.max(widest(map(texts, "title"), SIZE.title), widest(flatMap(texts, ({ sub, count }) => [sub, count]), SIZE.line)),
    button: widest([tepukSign, tolakSign], SIZE.button),
    dancers: spec.dancers.length,
    mats: spec.mats.length,
    endless: !!spec.endless,
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dims: Dims, choice: PlanChoice, width: number, height: number, px: number): { plan: Plan; ppu: number } {
  const step = (k: number, left: number): { plan: Plan; ppu: number } => {
    const plan = makePlan(dims, { ...choice, k });
    const ppu = viewFor(plan.box, width, height).ppu;
    const need = (px * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= k * 1.01 ? { plan, ppu } : step(Math.max(k, need * 1.04), left - 1);
  };
  return step(1, 6);
}

const keyOf = (dimensions: Dims) => JSON.stringify(dimensions);

export function createLayout(stage: IsoStage, labels: Labels, infos: RoundInfo[], place: (plan: Plan) => void) {
  const seen = { w: 0, h: 0, key: "" };
  const dims = map(infos, (round) => dimsOf(labels, round));
  const fit = (round: number) => {
    const { clientWidth: w, clientHeight: h } = stage.canvas;
    const dim = dims[round] ?? dims[0];
    const key = keyOf(dim);
    if (w <= 0 || h <= 0 || (Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1 && key === seen.key)) return;
    Object.assign(seen, { w, h, key });
    const isCurrentlyTall = isTall(w, h);
    const px = isCurrentlyTall && w < 500 ? 12 : 14;
    const choices: PlanChoice[] = isCurrentlyTall
      ? [{ k: 1, isStagger: true, isBelow: true }]
      : [
          { k: 1, isStagger: false, isBelow: false },
          { k: 1, isStagger: false, isBelow: true },
        ];
    const best = maxBy(map(choices, (planChoice) => settle(dim, planChoice, w, h, px)), "ppu") ?? settle(dim, choices[0], w, h, px);
    place(best.plan);
    applyView(stage, viewFor(best.plan.box, w, h), w, h);
  };
  return { fit };
}
