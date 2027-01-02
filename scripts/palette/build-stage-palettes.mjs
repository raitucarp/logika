/**
 * Writes src/data/stage-palettes.json: for every stage (part) the three colours that most colour its cover, found by a
 * k-means survey of the cover's pixels, and the day and night tints of the stage's footer band made from them. Run with
 * `node scripts/palette/build-stage-palettes.mjs` after a cover changes or a stage is added; it prints the survey and
 * fails when a band would leave any footer text under WCAG AA in any site palette.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { filter, flatMap, fromPairs, map, padEnd, round } from "lodash-es";
import { format, resolveConfig } from "prettier";
import { coverSwatchesOf } from "./cover-swatches.mjs";
import { stageWashOf } from "./stage-wash.mjs";
import { LEAST_CONTRAST, themesOf, weakestContrastsOf } from "./theme-contrast.mjs";

const ROOT = new URL("../../", import.meta.url);
const pathOf = (relativePath) => fileURLToPath(new URL(relativePath, ROOT));
const OUTPUT = pathOf("src/data/stage-palettes.json");
const SLUG_WIDTH = 26;

const parts = JSON.parse(readFileSync(pathOf("src/data/catalog/parts.json"), "utf8"));
const themes = themesOf(pathOf("src/app/globals.css"));

const surveyPart = async ({ slug, heroImage }) => {
  const swatches = await coverSwatchesOf(pathOf(`public${heroImage}`));
  return { slug, wash: stageWashOf(swatches) };
};
const surveyed = await Promise.all(map(parts, surveyPart));

const reportLineOf = ({ slug, wash }) => {
  const weakest = round(Math.min(...map(weakestContrastsOf(wash, themes), "ratio")), 2);
  return `${padEnd(slug, SLUG_WIDTH)} ${wash.survey.join(" ")}  day ${wash.day.join(" ")}  night ${wash.night.join(" ")}  AA ${weakest}`;
};
console.log(map(surveyed, reportLineOf).join("\n"));

const isUnreadable = ({ ratio }) => ratio < LEAST_CONTRAST;
const failuresOf = ({ slug, wash }) => {
  const withSlug = (failure) => ({ slug, ...failure });
  return map(filter(weakestContrastsOf(wash, themes), isUnreadable), withSlug);
};
const failures = flatMap(surveyed, failuresOf);
if (failures.length > 0) {
  console.error("footer text under WCAG AA:", failures);
  process.exit(1);
}

const paletteEntryOf = ({ slug, wash }) => [slug, wash];
const palettes = JSON.stringify(fromPairs(map(surveyed, paletteEntryOf)));
writeFileSync(OUTPUT, await format(palettes, { ...(await resolveConfig(OUTPUT)), filepath: OUTPUT }));
console.log("stage palettes written:", surveyed.length, "stages, checked in", themes.length, "site palettes");
