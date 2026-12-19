import { flatMap, map, max, range, some, sortBy, take, uniq, uniqBy } from "lodash-es";
import type { IsoStage } from "../engine";
import { applyView, freeAspect, isTall, viewFor } from "./frame";
import { windowOf } from "./marks";
import { makePlan, MIN_SIZE, SIZE, type Dims, type Plan } from "./plan";
import { parseQ, showQ } from "./q";
import { measure } from "./sprites";
import { numSurd, parseSurd } from "./surd";
import { fill, plaquesOf, say } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Picks the text scale for the canvas: it grows until the smallest in-world
 * text is at least 14 CSS px (12 on phones). Call `fit()` every frame; it
 * only acts when the canvas size changes.
 */

const widest = (texts: string[], size: number) => max(map(uniq(texts), (text) => measure(text, size))) ?? 0;

/** Every height the level names (for the width of the water and rope tags). */
function heights(spec: Spec) {
  const { steps, basins } = spec;
  const own = flatMap(steps, (step) => [
    ...Object.values(step.set ?? {}),
    ...(step.kind === "fill" ? Object.values(step.targets) : []),
    ...(step.kind === "rope" ? step.days : []),
  ]);
  return uniq([...map(basins, "start"), ...own]);
}

/** Every mark label the level's windows can show around its heights, with the ✓/✕ suffix. */
function markTexts(spec: Spec, labels: Labels) {
  const grid = map(spec.grid, parseQ);
  const asks = flatMap(spec.steps, (step) => (step.kind === "higher" || step.kind === "sum" ? [step.ask] : []));
  const around = flatMap([...heights(spec), ...asks], (character) => flatMap(range(grid.length), (z) => windowOf(grid, z, parseQ(spec.base), numSurd(parseSurd(character)))));
  const texts = map(uniqBy([...around, ...windowOf(grid, 0, parseQ(spec.base), 0)], showQ), (rational) => `${showQ(rational)}${labels.badMark}`);
  return take(sortBy(texts, (text) => -text.length), 12);
}

function dimsOf(spec: Spec, labels: Labels): Dims {
  const { ropeTag, waterUp } = labels;
  const { basins, steps } = spec;
  const values = map(heights(spec), say);
  const roped = map(basins, ({ id }) => some(steps, { kind: "rope", basin: id }));
  const ropes = some(roped) ? map(values, (value) => fill(ropeTag, { v: value })) : [];
  return {
    mark: widest(markTexts(spec, labels), SIZE.mark),
    tag: widest(map(values, (value) => fill(waterUp, { v: value })), SIZE.tag),
    rope: ropes.length > 0 ? widest(ropes, SIZE.tag) : 0,
    name: widest(map(basins, ({ sign, name }) => sign ?? name), SIZE.name),
    plaques: map(steps, (step) => map(plaquesOf(labels, spec, step), ({ text }) => measure(text, SIZE.plaque))),
    roped,
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dims: Dims, isTall: boolean, width: number, height: number, px: number) {
  const step = (k: number, left: number): Plan => {
    const plan = makePlan(dims, { k, isTall, aspect: freeAspect(width, height) });
    const ppu = viewFor(plan.box, width, height).ppu;
    const need = (px * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= k ? plan : step(Math.max(k, need * 1.04), left - 1);
  };
  return step(1, 16);
}

export function createLayout(stage: IsoStage, spec: Spec, labels: Labels, place: (plan: Plan) => void) {
  const seen = { w: 0, h: 0 };
  const dims = dimsOf(spec, labels);
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = stage.canvas;
    if (w <= 0 || h <= 0 || (Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1)) return;
    Object.assign(seen, { w, h });
    const isCurrentlyTall = isTall(w, h);
    const plan = settle(dims, isCurrentlyTall, w, h, isCurrentlyTall && w < 500 ? 12 : 14);
    place(plan);
    applyView(stage, viewFor(plan.box, w, h), w, h);
  };
  return { fit };
}
