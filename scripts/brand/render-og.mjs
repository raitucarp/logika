/**
 * Renders Open Graph / social preview images (JPEG, 1200×630) from the site's
 * existing editorial illustrations into public/og/<key>.jpg:
 *   site  → home hero card art, peta → world map,
 *   <part-slug> / <section-slug> → each live part's / section's heroImage.
 * Keys must match `ogImageFor()` in src/lib/seo/urls.ts.
 * Run with `node scripts/brand/render-og.mjs` after adding a topic.
 */
import { mkdirSync, readFileSync } from "node:fs";
import sharp from "sharp";
import { flatMap } from "lodash-es";

const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const seo = read("src/data/copy/seo.json");
const pages = read("src/data/copy/pages.json");
const catalog = read("src/data/catalog/parts.json");
const parts = Array.isArray(catalog) ? catalog : catalog.parts;
const { dir, width, height, siteImage, mapImage } = seo.og;

const liveParts = parts.filter((p) => p.status === "live");
const jobs = [
  [siteImage, pages.home.heroCardImage],
  [mapImage, "/images/site/world-map-parchment.webp"],
  ...liveParts.filter((p) => p.heroImage).map((p) => [p.slug, p.heroImage]),
  ...flatMap(liveParts, (part) => flatMap(part.chapters, "sections"))
    .filter((sec) => sec.status === "live" && sec.heroImage)
    .map((sec) => [sec.slug, sec.heroImage]),
];

const render = async ([key, src]) => {
  await sharp(`public${src}`)
    .resize(width, height, { fit: "cover", position: "attention" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(`public${dir}/${key}.jpg`);
  console.log(`og: ${key} ← ${src}`);
};

mkdirSync(`public${dir}`, { recursive: true });
await jobs.reduce((done, job) => done.then(() => render(job)), Promise.resolve());
