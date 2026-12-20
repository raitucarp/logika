/**
 * Cuts each labelled element of the home hero out of its layer into a small sprite, so a hover
 * spotlight is just that sprite shown with a CSS glow (see HeroSpotlight):
 *   public/images/home/spot/<label-id>.webp
 * The cut follows the label's `shape` (src/data/copy/home-hero.json), softened at its edge and faded
 * at its foot by `fade`. Parts the layer lifted toward the page's paper (light rope, pale stones) are
 * set back on that paper, so the sprite is solid and the glow never shows through it; its rim keeps the
 * art's own colour, so no pale paper edge shows between the element and its glow.
 * Its box is `spotBox()` in src/components/home/heroLayers.ts: keep PAD in step with SPOT_PAD there.
 * Run with `node scripts/brand/render-hero-spots.mjs` after changing the hero art or a label's shape.
 */
import { mkdirSync, readFileSync } from "node:fs";
import sharp from "sharp";
import { groupBy, map, max, min, range } from "lodash-es";

const LAYER_WIDTH = 1584;
const LAYER_HEIGHT = 672;
const PAD = 0.6;
const PAPER = [249, 242, 224];
/** Layer alpha from LOW to SOLID ramps up to a solid element; below LOW is a hairline (the front's horizon)
 * or paper grain, and stays out. */
const LOW = 0.16;
const SOLID = 0.34;
const OUT = "public/images/home/spot";

const hero = JSON.parse(readFileSync("src/data/copy/home-hero.json", "utf8"));
const clampPercent = (percent) => Math.min(100, Math.max(0, percent));
const smooth = (alpha) => {
  const progress = Math.min(1, Math.max(0, (alpha - LOW) / (SOLID - LOW)));
  return progress * progress * (3 - 2 * progress);
};

const roundEdge = (edge) => Math.round(edge / 100);

/** The sprite's box in % of the layer, then in whole layer pixels. */
const boxOf = ({ shape }) => {
  const [xValues, yValues] = [map(shape, 0), map(shape, 1)];
  const percent = [min(xValues) - PAD, min(yValues) - PAD, max(xValues) + PAD, max(yValues) + PAD].map(clampPercent);
  const [left, top, right, bottom] = [
    percent[0] * LAYER_WIDTH,
    percent[1] * LAYER_HEIGHT,
    percent[2] * LAYER_WIDTH,
    percent[3] * LAYER_HEIGHT,
  ].map(roundEdge);
  return { left, top, width: right - left, height: bottom - top };
};

/** The outline as a soft-edged alpha mask over the box, fading out over the bottom `fade` of its height. */
const maskOf = async ({ shape, fade = 0 }, box) => {
  const createPoint = ([x, y]) => `${(x / 100) * LAYER_WIDTH - box.left},${(y / 100) * LAYER_HEIGHT - box.top}`;
  const points = shape.map(createPoint).join(" ");
  const createYValue = ([, y]) => (y / 100) * LAYER_HEIGHT - box.top;
  const yValues = shape.map(createYValue);
  const [top, foot] = [min(yValues), max(yValues)];
  const gradient = `<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="${foot - (foot - top) * fade}" x2="0" y2="${foot}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${box.width}" height="${box.height}"><defs>${gradient}<filter id="b"><feGaussianBlur stdDeviation="1.6"/></filter></defs><polygon points="${points}" fill="${fade > 0 ? "url(#g)" : "#fff"}" filter="url(#b)"/></svg>`;
  return sharp(Buffer.from(svg)).ensureAlpha().extractChannel(3).raw().toBuffer();
};

/** How far inside the element each pixel is: 1 deep inside, falling to 0 over the last couple of pixels. */
const interiorOf = async (rgba, box) => {
  const markSolidPixel = (index) => (rgba[index + 3] / 255 >= LOW ? 255 : 0);
  const solid = Buffer.from(range(0, rgba.length, 4).map(markSolidPixel));
  const soft = await sharp(solid, { raw: { width: box.width, height: box.height, channels: 1 } })
    .blur(1.4)
    .extractChannel(0)
    .raw()
    .toBuffer();
  return (pixelIndex) => Math.min(1, Math.max(0, (soft[pixelIndex] / 255 - 0.6) / 0.35));
};

/** A faint horizontal hairline (the front's horizon): weak, with nothing drawn a few rows above or below.
 * Anything crossing it (a spout, a figure) is drawn there too, so it stays. The sky keeps its thin lines. */
const HAIR = { reach: 6, faint: 0.3, empty: 0.05 };
const hairlineOf = (rgba, box, layer) => (pixelIndex) => {
  const [x, y] = [pixelIndex % box.width, Math.floor(pixelIndex / box.width)];
  const alphaAt = (neighborY) =>
    neighborY < 0 || neighborY >= box.height ? 0 : rgba[(neighborY * box.width + x) * 4 + 3] / 255;
  const isEmptyRow = (neighborY) => alphaAt(neighborY) < HAIR.empty;
  return layer !== "sky" && alphaAt(y) < HAIR.faint && [y - HAIR.reach, y + HAIR.reach].every(isEmptyRow);
};

const render = async (layer, labels) => {
  const art = sharp(`public/images/home/hero-${layer}.webp`).ensureAlpha();
  const renderLabelSpot = async (label) => {
    const box = boxOf(label);
    const [rgba, mask] = await Promise.all([art.clone().extract(box).raw().toBuffer(), maskOf(label, box)]);
    const [inside, hairline] = [await interiorOf(rgba, box), hairlineOf(rgba, box, layer)];
    const out = Buffer.alloc(rgba.length);
    const compositePixel = (index) => {
      const [alpha, insideWeight] = [rgba[index + 3] / 255, inside(index / 4)];
      const onPaper = (channel) => alpha * rgba[index + channel] + (1 - alpha) * PAPER[channel];
      const blendChannelWithPaper = (channel) =>
        (out[index + channel] = Math.round(
          insideWeight * onPaper(channel) + (1 - insideWeight) * rgba[index + channel]
        ));
      [0, 1, 2].forEach(blendChannelWithPaper);
      out[index + 3] = hairline(index / 4) ? 0 : Math.round(smooth(alpha) * mask[index / 4]);
    };
    range(0, rgba.length, 4).forEach(compositePixel);
    await sharp(out, { raw: { width: box.width, height: box.height, channels: 4 } })
      .webp({ quality: 86, alphaQuality: 90, effort: 6 })
      .toFile(`${OUT}/${label.id}.webp`);
    console.log(`spot: ${label.id} ← ${layer} ${box.width}×${box.height}`);
  };
  await Promise.all(labels.map(renderLabelSpot));
};

mkdirSync(OUT, { recursive: true });
const byLayer = groupBy(hero.labels, "layer");

const renderLayerInTurn = (done, [layer, labels]) => {
  const renderNextLayer = () => render(layer, labels);
  return done.then(renderNextLayer);
};
await Object.entries(byLayer).reduce(renderLayerInTurn, Promise.resolve());
