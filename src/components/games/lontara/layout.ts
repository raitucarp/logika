import { map, max, maxBy, uniq } from "lodash-es";
import type { IsoStage } from "../engine";
import { applyView, isTall, viewFor } from "./frame";
import { makeGlyphChip } from "./glyph";
import { makePlan, MIN_SIZE, SIZE, type Dims, type Plan, type PlanChoice } from "./plan";
import type { RoundInfo } from "./round";
import { measure } from "./sprites";
import { deskText } from "./text";
import type { Labels } from "./types";

/**
 * Picks the arrangement for the canvas and the letter: wide canvases try the
 * desk beside the rows and below them, tall ones stack it below and stagger
 * crowded labels. The text scale grows until the smallest in-world text
 * reaches 14 CSS px (12 on phones); the arrangement whose pieces come out
 * largest wins. Call `fit(round)` every frame; it only acts when the canvas
 * or the letter's rows and texts change.
 */

const widest = (texts: string[], size: number) => max(map(uniq(texts), (text) => measure(text, size))) ?? 0;

/** Width of an entry chip at text scale 1 (measured, then freed). */
function chipWidth(glyph: string | undefined, text: string) {
  const glyphChip = makeGlyphChip(glyph, text, SIZE.entry, { color: "#000", background: "#fff", border: "#000" });
  glyphChip.material.map?.dispose();
  glyphChip.material.dispose();
  return glyphChip.scale.x;
}

function dimsOf(labels: Labels, round: RoundInfo): Dims {
  const { spec, name, glyph } = round;
  const { emptyEntry, ujiSign, mustahilSign } = labels;
  const text = deskText(round, labels);
  return {
    name: widest(map(spec.signs, name), SIZE.name),
    spell: widest(map(spec.spellings, name), SIZE.spell),
    entry: Math.max(chipWidth(undefined, emptyEntry), max(map(spec.signs, (sign) => chipWidth(glyph(sign), name(sign)))) ?? 0),
    board: Math.max(widest([text.title], SIZE.title), widest([text.sub, text.line], SIZE.line)),
    button: widest([ujiSign, mustahilSign], SIZE.button),
    signs: spec.signs.length,
    spellings: spec.spellings.length,
    shift: spec.shift ?? 0,
    endless: spec.endless ?? "none",
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dims: Dims, choice: PlanChoice, width: number, height: number, px: number): { plan: Plan; ppu: number } {
  const step = (k: number, left: number): { plan: Plan; ppu: number } => {
    const plan = makePlan(dims, { ...choice, k });
    const ppu = viewFor(plan.box, width, height).ppu;
    const need = (px * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= k ? { plan, ppu } : step(Math.max(k, need * 1.04), left - 1);
  };
  return step(1, 8);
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
