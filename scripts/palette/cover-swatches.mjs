/**
 * The main colours of a picture: its pixels, shrunk and moved into OKLab, grouped by k-means into a handful of swatches,
 * each with the share of the picture it covers. Seeds are picked the same way every run, so the survey repeats exactly.
 */
import { chunk, filter, groupBy, map, maxBy, meanBy, minBy, orderBy, range, reduce, round, sumBy } from "lodash-es";
import sharp from "sharp";
import { bytesOfOklab, hexOfBytes, oklabOfBytes, oklchOf } from "./oklab.mjs";

const SAMPLE_SIDE = 64;
const CHANNELS = 3;
const SWATCH_COUNT = 7;
const ROUNDS = 16;

const distanceOf = (first, second) =>
  Math.hypot(
    first.lightness - second.lightness,
    first.greenRed - second.greenRed,
    first.blueYellow - second.blueYellow
  );

const meanColourOf = (colours) => ({
  lightness: meanBy(colours, "lightness"),
  greenRed: meanBy(colours, "greenRed"),
  blueYellow: meanBy(colours, "blueYellow"),
});

/** The index of the seed nearest this colour. */
const nearestSeedOf = (seeds) => (colour) => {
  const distanceToSeed = (seedIndex) => distanceOf(colour, seeds[seedIndex]);
  return minBy(range(seeds.length), distanceToSeed);
};

/** Farthest-point seeding: the colour nearest the mean first, then each time the colour farthest from every seed. */
const seedsOf = (colours) => {
  const mean = meanColourOf(colours);
  const distanceToMean = (colour) => distanceOf(colour, mean);
  const addFarthest = (seeds) => {
    const distanceToSeeds = (colour) => distanceOf(colour, seeds[nearestSeedOf(seeds)(colour)]);
    return [...seeds, maxBy(colours, distanceToSeeds)];
  };
  return reduce(range(SWATCH_COUNT - 1), addFarthest, [minBy(colours, distanceToMean)]);
};

/** One k-means round: every colour joins its nearest seed, and each seed moves to the mean of its colours. */
const settle = (colours) => (seeds) => {
  const groups = groupBy(colours, nearestSeedOf(seeds));
  const movedSeed = (seed, seedIndex) => (groups[seedIndex] ? meanColourOf(groups[seedIndex]) : seed);
  return map(seeds, movedSeed);
};

const swatchOf = (groups, total) => (seed, seedIndex) => {
  const members = groups[seedIndex] ?? [];
  const { lightness, chroma, hue } = oklchOf(seed);
  return {
    hex: hexOfBytes(bytesOfOklab(seed)),
    share: round(members.length / total, 3),
    lightness: round(lightness, 3),
    chroma: round(chroma, 3),
    hue: round(hue),
  };
};

const isPresent = ({ share }) => share > 0;

/** The swatches of the picture at this path, the largest first. */
export async function coverSwatchesOf(path) {
  const pixels = await sharp(path).removeAlpha().resize(SAMPLE_SIDE, SAMPLE_SIDE).raw().toBuffer();
  const colours = map(chunk([...pixels], CHANNELS), oklabOfBytes);
  const seeds = reduce(range(ROUNDS), settle(colours), seedsOf(colours));
  const groups = groupBy(colours, nearestSeedOf(seeds));
  const swatches = map(seeds, swatchOf(groups, colours.length));
  return orderBy(filter(swatches, isPresent), ["share"], ["desc"]);
}

/** How much a swatch colours the picture: its share, lifted by its chroma, so a small vivid patch still counts. */
export const colourWeightOf = ({ share, chroma }) => Math.sqrt(share) * chroma;

export const totalShareOf = (swatches) => sumBy(swatches, "share");
