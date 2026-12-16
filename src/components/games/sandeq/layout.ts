import { flatMap, map, max, maxBy, uniq } from "lodash-es";
import type { IsoStage } from "../engine";
import { applyView, isTall, viewFor } from "./frame";
import { SLOT_KEYS } from "./laws";
import { makePlan, MIN_SIZE, SIZE, type Dims, type Plan } from "./plan";
import { testSlots } from "./rules";
import { measure } from "./sprites";
import { boatOf, cargoTexts, lawSign, memberText, plaquesOf, resultLines, slotSign } from "./text";
import type { Labels, Spec, Step } from "./types";

/**
 * Picks the arrangement for the canvas (two columns, or one column with the
 * crates in two rows, whichever shows the beach larger) and grows the text
 * scale until the smallest in-world text is at least 14 CSS px (12 on phones). Call `fit()` every frame; it only acts when
 * the canvas size changes.
 */

const widest = (texts: string[], size: number) => max(map(uniq(texts), (t) => measure(t, size))) ?? 0;

const tuples = (xs: string[], n: number): string[][] => (n === 0 ? [[]] : flatMap(tuples(xs, n - 1), (t) => map(xs, (x) => [...t, x])));

/** Every result line a check can show (each case of its cargo), for the slate's width. */
function lineTexts(labels: Labels, spec: Spec, step: Step) {
  const boat = boatOf(spec, step);
  return flatMap(tuples(boat.cargo, SLOT_KEYS[step.law].length), (slots) => {
    const o = slots.length ? testSlots(boat, step, slots) : null;
    return o ? resultLines(labels, boat, step.law, o, step) : [];
  });
}

function dimsOf(spec: Spec, labels: Labels): Dims {
  const slotTexts = flatMap(spec.steps, (step) =>
    flatMap(SLOT_KEYS[step.law], (key) => [slotSign(labels, key, null), ...map(boatOf(spec, step).cargo, (c) => slotSign(labels, key, memberText(boatOf(spec, step), c)))])
  );
  return {
    cargo: widest(flatMap(spec.boats, (b) => cargoTexts(labels, b)), SIZE.text),
    cells: max(map(spec.boats, (b) => cargoTexts(labels, b).length)) ?? 1,
    boat: widest(map(spec.boats, "name"), SIZE.sign),
    law: widest(map(spec.steps, (s) => lawSign(labels, spec, s)), SIZE.sign),
    slot: widest(slotTexts, SIZE.text),
    line: widest(flatMap(spec.steps, (s) => lineTexts(labels, spec, s)), SIZE.text),
    plaques: map(spec.steps, (s) => map(plaquesOf(labels, s), (p) => measure(p.text, SIZE.text))),
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dims: Dims, tall: boolean, w: number, h: number, px: number) {
  const step = (k: number, left: number): { plan: Plan; ppu: number } => {
    const plan = makePlan(dims, { k, tall });
    const ppu = viewFor(plan.box, w, h).ppu;
    const need = (px * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= k ? { plan, ppu } : step(Math.max(k, need * 1.04), left - 1);
  };
  return step(1, 10);
}

export function createLayout(stage: IsoStage, spec: Spec, labels: Labels, place: (plan: Plan) => void) {
  const seen = { w: 0, h: 0 };
  const memo = { dims: null as Dims | null };
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = stage.canvas;
    if (w <= 0 || h <= 0 || (Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1)) return;
    Object.assign(seen, { w, h });
    memo.dims = memo.dims ?? dimsOf(spec, labels);
    const px = isTall(w, h) && w < 500 ? 12 : 14;
    const dims = memo.dims;
    const plan = (maxBy(map([false, true], (tall) => settle(dims, tall, w, h, px)), "ppu") ?? settle(dims, true, w, h, px)).plan;
    place(plan);
    applyView(stage, viewFor(plan.box, w, h), w, h);
  };
  return { fit };
}
