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

const widest = (texts: string[], size: number) => max(map(uniq(texts), (t) => measure(t, size))) ?? 0;

/** Width of an entry chip at text scale 1 (measured, then freed). */
function chipWidth(glyph: string | undefined, text: string) {
  const s = makeGlyphChip(glyph, text, SIZE.entry, { color: "#000", background: "#fff", border: "#000" });
  s.material.map?.dispose();
  s.material.dispose();
  return s.scale.x;
}

function dimsOf(labels: Labels, r: RoundInfo): Dims {
  const text = deskText(r, labels);
  return {
    name: widest(map(r.spec.signs, r.name), SIZE.name),
    spell: widest(map(r.spec.spellings, r.name), SIZE.spell),
    entry: Math.max(chipWidth(undefined, labels.emptyEntry), max(map(r.spec.signs, (x) => chipWidth(r.glyph(x), r.name(x)))) ?? 0),
    board: Math.max(widest([text.title], SIZE.title), widest([text.sub, text.line], SIZE.line)),
    button: widest([labels.ujiSign, labels.mustahilSign], SIZE.button),
    signs: r.spec.signs.length,
    spellings: r.spec.spellings.length,
    shift: r.spec.shift ?? 0,
    endless: r.spec.endless ?? "none",
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dims: Dims, choice: PlanChoice, w: number, h: number, px: number): { plan: Plan; ppu: number } {
  const step = (k: number, left: number): { plan: Plan; ppu: number } => {
    const plan = makePlan(dims, { ...choice, k });
    const ppu = viewFor(plan.box, w, h).ppu;
    const need = (px * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= k ? { plan, ppu } : step(Math.max(k, need * 1.04), left - 1);
  };
  return step(1, 8);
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
