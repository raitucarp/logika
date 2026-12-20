import { map, max, maxBy, uniq } from "lodash-es";
import type { IsometricStage } from "../engine";
import { applyView, isTall, viewFor } from "./frame";
import { makeGlyphChip } from "./glyph";
import { makePlan, type Plan } from "./plan";
import { MIN_SIZE, SIZE, type Dimensions, type PlanChoice } from "./plan-sizes";
import type { RoundInformation } from "./round";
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

const widest = (texts: string[], size: number) => {
  const measureText = (text: string) => measure(text, size);
  return max(map(uniq(texts), measureText)) ?? 0;
};

/** Width of an entry chip at text scale 1 (measured, then freed). */
function chipWidth(glyph: string | undefined, text: string) {
  const glyphChip = makeGlyphChip(glyph, text, SIZE.entry, { color: "#000", background: "#fff", border: "#000" });
  glyphChip.material.map?.dispose();
  glyphChip.material.dispose();
  return glyphChip.scale.x;
}

function dimensionsOf(labels: Labels, round: RoundInformation): Dimensions {
  const { specification, name, glyph } = round;
  const { emptyEntry, ujiSign, mustahilSign } = labels;
  const text = deskText(round, labels);
  const measureSignChip = (sign: string) => chipWidth(glyph(sign), name(sign));
  return {
    name: widest(map(specification.signs, name), SIZE.name),
    spell: widest(map(specification.spellings, name), SIZE.spell),
    entry: Math.max(chipWidth(undefined, emptyEntry), max(map(specification.signs, measureSignChip)) ?? 0),
    board: Math.max(widest([text.title], SIZE.title), widest([text.sub, text.line], SIZE.line)),
    button: widest([ujiSign, mustahilSign], SIZE.button),
    signs: specification.signs.length,
    spellings: specification.spellings.length,
    shift: specification.shift ?? 0,
    endless: specification.endless ?? "none",
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(
  dimensions: Dimensions,
  choice: PlanChoice,
  width: number,
  height: number,
  pixels: number
): { plan: Plan; ppu: number } {
  const step = (textScale: number, left: number): { plan: Plan; ppu: number } => {
    const plan = makePlan(dimensions, { ...choice, textScale });
    const ppu = viewFor(plan.box, width, height).ppu;
    const need = (pixels * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= textScale ? { plan, ppu } : step(Math.max(textScale, need * 1.04), left - 1);
  };
  return step(1, 8);
}

const keyOf = (dimensions: Dimensions) => JSON.stringify(dimensions);

type PlaceFunction = (plan: Plan) => void;

export function createLayout(
  stage: IsometricStage,
  labels: Labels,
  information: RoundInformation[],
  place: PlaceFunction
) {
  const seen = { width: 0, height: 0, key: "" };
  const createDimension = (round: RoundInformation) => dimensionsOf(labels, round);
  const dimensions = map(information, createDimension);
  const fit = (round: number) => {
    const { clientWidth: width, clientHeight: height } = stage.canvas;
    const dimension = dimensions[round] ?? dimensions[0];
    const key = keyOf(dimension);
    if (
      width <= 0 ||
      height <= 0 ||
      (Math.abs(width - seen.width) < 1 && Math.abs(height - seen.height) < 1 && key === seen.key)
    )
      return;
    Object.assign(seen, { width, height, key });
    const isCurrentlyTall = isTall(width, height);
    const pixels = isCurrentlyTall && width < 500 ? 12 : 14;
    const choices: PlanChoice[] = isCurrentlyTall
      ? [{ textScale: 1, isStagger: true, isBelow: true }]
      : [
          { textScale: 1, isStagger: false, isBelow: false },
          { textScale: 1, isStagger: false, isBelow: true },
        ];
    const settlePlanChoice = (planChoice: PlanChoice) => settle(dimension, planChoice, width, height, pixels);
    const best = maxBy(map(choices, settlePlanChoice), "ppu") ?? settle(dimension, choices[0], width, height, pixels);
    place(best.plan);
    applyView(stage, viewFor(best.plan.box, width, height), width, height);
  };
  return { fit };
}
