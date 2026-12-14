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

const W = 1584;
const H = 672;
const PAD = 0.6;
const PAPER = [249, 242, 224];
/** Layer alpha from LOW to SOLID ramps up to a solid element; below LOW is a hairline (the front's horizon)
 * or paper grain, and stays out. */
const LOW = 0.16;
const SOLID = 0.34;
const OUT = "public/images/home/spot";

const hero = JSON.parse(readFileSync("src/data/copy/home-hero.json", "utf8"));
const clampPct = (v) => Math.min(100, Math.max(0, v));
const smooth = (v) => {
  const t = Math.min(1, Math.max(0, (v - LOW) / (SOLID - LOW)));
  return t * t * (3 - 2 * t);
};

/** The sprite's box in % of the layer, then in whole layer pixels. */
const boxOf = ({ shape }) => {
  const [xs, ys] = [map(shape, 0), map(shape, 1)];
  const pct = [min(xs) - PAD, min(ys) - PAD, max(xs) + PAD, max(ys) + PAD].map(clampPct);
  const [l, t, r, b] = [pct[0] * W, pct[1] * H, pct[2] * W, pct[3] * H].map((v) => Math.round(v / 100));
  return { left: l, top: t, width: r - l, height: b - t };
};

/** The outline as a soft-edged alpha mask over the box, fading out over the bottom `fade` of its height. */
const maskOf = async ({ shape, fade = 0 }, box) => {
  const pts = shape.map(([x, y]) => `${(x / 100) * W - box.left},${(y / 100) * H - box.top}`).join(" ");
  const ys = shape.map(([, y]) => (y / 100) * H - box.top);
  const [top, foot] = [min(ys), max(ys)];
  const grad = `<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="${foot - (foot - top) * fade}" x2="0" y2="${foot}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${box.width}" height="${box.height}"><defs>${grad}<filter id="b"><feGaussianBlur stdDeviation="1.6"/></filter></defs><polygon points="${pts}" fill="${fade > 0 ? "url(#g)" : "#fff"}" filter="url(#b)"/></svg>`;
  return sharp(Buffer.from(svg)).ensureAlpha().extractChannel(3).raw().toBuffer();
};

/** How far inside the element each pixel is: 1 deep inside, falling to 0 over the last couple of pixels. */
const interiorOf = async (rgba, box) => {
  const solid = Buffer.from(range(0, rgba.length, 4).map((i) => (rgba[i + 3] / 255 >= LOW ? 255 : 0)));
  const soft = await sharp(solid, { raw: { width: box.width, height: box.height, channels: 1 } }).blur(1.4).extractChannel(0).raw().toBuffer();
  return (p) => Math.min(1, Math.max(0, (soft[p] / 255 - 0.6) / 0.35));
};

/** A faint horizontal hairline (the front's horizon): weak, with nothing drawn a few rows above or below.
 * Anything crossing it (a spout, a figure) is drawn there too, so it stays. The sky keeps its thin lines. */
const HAIR = { reach: 6, faint: 0.3, empty: 0.05 };
const hairlineOf = (rgba, box, layer) => (p) => {
  const [x, y] = [p % box.width, Math.floor(p / box.width)];
  const alphaAt = (yy) => (yy < 0 || yy >= box.height ? 0 : rgba[(yy * box.width + x) * 4 + 3] / 255);
  return layer !== "sky" && alphaAt(y) < HAIR.faint && [y - HAIR.reach, y + HAIR.reach].every((yy) => alphaAt(yy) < HAIR.empty);
};

const render = async (layer, labels) => {
  const art = sharp(`public/images/home/hero-${layer}.webp`).ensureAlpha();
  await Promise.all(
    labels.map(async (label) => {
      const box = boxOf(label);
      const [rgba, mask] = await Promise.all([art.clone().extract(box).raw().toBuffer(), maskOf(label, box)]);
      const [inside, hairline] = [await interiorOf(rgba, box), hairlineOf(rgba, box, layer)];
      const out = Buffer.alloc(rgba.length);
      range(0, rgba.length, 4).forEach((i) => {
        const [a, w] = [rgba[i + 3] / 255, inside(i / 4)];
        const onPaper = (k) => a * rgba[i + k] + (1 - a) * PAPER[k];
        [0, 1, 2].forEach((k) => (out[i + k] = Math.round(w * onPaper(k) + (1 - w) * rgba[i + k])));
        out[i + 3] = hairline(i / 4) ? 0 : Math.round(smooth(a) * mask[i / 4]);
      });
      await sharp(out, { raw: { width: box.width, height: box.height, channels: 4 } })
        .webp({ quality: 86, alphaQuality: 90, effort: 6 })
        .toFile(`${OUT}/${label.id}.webp`);
      console.log(`spot: ${label.id} ← ${layer} ${box.width}×${box.height}`);
    })
  );
};

mkdirSync(OUT, { recursive: true });
const byLayer = groupBy(hero.labels, "layer");
await Object.entries(byLayer).reduce((done, [layer, labels]) => done.then(() => render(layer, labels)), Promise.resolve());
