/**
 * Renders Open Graph / social preview images (JPEG, 1200×630) from the site's
 * existing editorial illustrations into public/og/<key>.jpg:
 *   site  → its own illustration (og.siteSource), peta → world map,
 *   <part-slug> / <section-slug> → each live part's / section's heroImage (a preview section's part hero).
 * Keys must match `ogImageFor()` in src/lib/seo/urls.ts.
 * Run with `node scripts/brand/render-open-graph.mjs` after adding a topic.
 */
import { mkdirSync, readFileSync } from "node:fs";
import sharp from "sharp";
import { flatMap } from "lodash-es";

const read = (filePath) => JSON.parse(readFileSync(filePath, "utf8"));
const seo = read("src/data/copy/seo.json");
const catalog = read("src/data/catalog/parts.json");
const parts = Array.isArray(catalog) ? catalog : catalog.parts;
const { dir: directory, width, height, siteImage, siteSource, mapImage } = seo.og;

const isLive = (part) => part.status === "live";

const liveParts = parts.filter(isLive);

const hasHeroImage = (livePart) => livePart.heroImage;
const pairPartWithHeroImage = (livePart) => [livePart.slug, livePart.heroImage];
/**
 * A preview section (`pendingImages`) has no picture of its own yet: its card shows its part's hero instead, so the
 * script never reads a file that does not exist.
 */
const listSectionJobs = (part) => {
  const pictureOf = (section) => (section.pendingImages ? part.heroImage : section.heroImage);
  const isLiveAndPictured = (section) => section.status === "live" && pictureOf(section);
  const pairSectionWithPicture = (section) => [section.slug, pictureOf(section)];
  return flatMap(part.chapters, "sections").filter(isLiveAndPictured).map(pairSectionWithPicture);
};
const jobs = [
  [siteImage, siteSource],
  [mapImage, "/images/site/benua-nalar.webp"],
  ...liveParts.filter(hasHeroImage).map(pairPartWithHeroImage),
  ...flatMap(liveParts, listSectionJobs),
];

const render = async ([key, source]) => {
  await sharp(`public${source}`)
    .resize(width, height, { fit: "cover", position: "attention" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(`public${directory}/${key}.jpg`);
  console.log(`og: ${key} ← ${source}`);
};

mkdirSync(`public${directory}`, { recursive: true });

const renderJobInTurn = (done, job) => {
  const renderNextJob = () => render(job);
  return done.then(renderNextJob);
};
await jobs.reduce(renderJobInTurn, Promise.resolve());
