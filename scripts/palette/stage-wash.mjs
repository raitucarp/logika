/**
 * From a cover's swatches to a stage's wash: the three colours that most colour the cover, told apart by hue, and the
 * day and night tints made from them. The tints share one lightness and a bounded chroma, so every stage's band is as
 * faint as the next and only its colours differ; the night set is darker and quieter, not merely more transparent.
 */
import { clamp, constant, filter, map, maxBy, orderBy, reduce, take, times } from "lodash-es";
import { colourWeightOf } from "./cover-swatches.mjs";
import { bytesOfOklab, hexOfBytes, oklabOfOklch } from "./oklab.mjs";

const STOP_COUNT = 3;
/** Paper and near-black ink colour every cover alike, so they never lead a stage's wash. */
const LEAST_CHROMA = 0.025;
const DARKEST = 0.2;
const LIGHTEST = 0.9;
/** Two picks closer in hue than this read as one colour. */
const LEAST_HUE_GAP = 18;
const HALF_TURN = 180;
const FULL_TURN = 360;

/** Lightness and chroma bounds of the tints; the chroma follows the surveyed colour, scaled and kept within bounds. */
export const TINT = {
  day: { lightness: 0.6, chromaScale: 1.35, leastChroma: 0.05, mostChroma: 0.14 },
  night: { lightness: 0.36, chromaScale: 1.5, leastChroma: 0.05, mostChroma: 0.12 },
};

const hueGapOf = (firstHue, secondHue) => {
  const gap = Math.abs(firstHue - secondHue) % FULL_TURN;
  return gap > HALF_TURN ? FULL_TURN - gap : gap;
};

const isColourful = ({ chroma, lightness }) => chroma >= LEAST_CHROMA && lightness >= DARKEST && lightness <= LIGHTEST;

/** Adds the swatch unless its hue is already taken. */
const addDistinct = (picks, swatch) => {
  const isNear = ({ hue }) => hueGapOf(hue, swatch.hue) < LEAST_HUE_GAP;
  return picks.some(isNear) ? picks : [...picks, swatch];
};

/** The cover's leading colours, the strongest first; a cover with fewer lends its paper, its lightest swatch, to the last stops. */
export const leadingSwatchesOf = (swatches) => {
  const colourful = orderBy(filter(swatches, isColourful), [colourWeightOf], ["desc"]);
  const picks = take(reduce(colourful, addDistinct, []), STOP_COUNT);
  const paper = maxBy(swatches, "lightness");
  const fill = times(STOP_COUNT - picks.length, constant(paper));
  return [...picks, ...fill];
};

const tintOf =
  ({ lightness, chromaScale, leastChroma, mostChroma }) =>
  ({ chroma, hue }) => {
    const tintChroma = clamp(chroma * chromaScale, leastChroma, mostChroma);
    return hexOfBytes(bytesOfOklab(oklabOfOklch({ lightness, chroma: tintChroma, hue })));
  };

const hexOf = ({ hex }) => hex;

/** The surveyed colours of a stage and its day and night tints, each from, via and to. */
export const stageWashOf = (swatches) => {
  const leading = leadingSwatchesOf(swatches);
  return { survey: map(leading, hexOf), day: map(leading, tintOf(TINT.day)), night: map(leading, tintOf(TINT.night)) };
};
