/**
 * Writes src/data/stage-tints.json: the hue each stage (part) takes from its own picture, the hue of each of its
 * chapters, spread evenly around the stage's hue so chapters stay one family yet tell apart, and the hue of every
 * glossary topic, which is its chapter's. Run with `node scripts/glossary/build-tints.mjs` after a part picture changes
 * or a chapter is added; a unit test fails while a glossary topic has no hue.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { flatMap, fromPairs, groupBy, map, mapValues, round, uniq, uniqBy } from "lodash-es";
import { imageHueOf } from "./image-hue.mjs";

const DATA = new URL("../../src/data/", import.meta.url);
const PUBLIC = new URL("../../public", import.meta.url);
const OUTPUT = new URL("stage-tints.json", DATA);
/** Degrees between two neighbouring chapters of one stage, and the most a chapter strays from its stage's hue. */
const CHAPTER_STEP = 14;
const WIDEST_STRAY = 50;
const FULL_TURN = 360;

const readJson = (url) => JSON.parse(readFileSync(url, "utf8"));
const parts = readJson(new URL("catalog/parts.json", DATA));
const upcomingChapters = readJson(new URL("catalog/upcoming-chapters.json", DATA));

const partHueOf = async ({ slug, heroImage }) => [slug, await imageHueOf(`${PUBLIC.pathname.slice(1)}${heroImage}`)];
const partHues = fromPairs(await Promise.all(map(parts, partHueOf)));

const liveChaptersOf = ({ chapters = [] }) => chapters;
const toChapter = ({ slug, partSlug }) => ({ slug, partSlug });
const chapters = uniqBy([...flatMap(parts, liveChaptersOf), ...map(upcomingChapters, toChapter)], "slug");

/** Each chapter's hue: its stage's, turned by its place among the stage's chapters. */
const chapterHuesOfStage = (stageChapters, partSlug) => {
  const step = Math.min(CHAPTER_STEP, (2 * WIDEST_STRAY) / Math.max(stageChapters.length - 1, 1));
  const middle = (stageChapters.length - 1) / 2;
  const hueOf = ({ slug }, index) => {
    const hue = (partHues[partSlug] + (index - middle) * step + FULL_TURN) % FULL_TURN;
    return [slug, round(hue)];
  };
  return map(stageChapters, hueOf);
};
const chapterHues = fromPairs(flatMap(groupBy(chapters, "partSlug"), chapterHuesOfStage));

/** The chapter that teaches each topic, so a glossary file may be named apart from its chapter's slug. */
const topicChapterPairsOf = ({ slug: chapterSlug, sections = [] }) => {
  const withChapter = ({ slug: topicSlug }) => [topicSlug, chapterSlug];
  return map(sections, withChapter);
};
const chapterOfTopic = fromPairs(
  flatMap([...flatMap(parts, liveChaptersOf), ...upcomingChapters], topicChapterPairsOf)
);

const glossaryFiles = readdirSync(new URL("glossary/", DATA));
const topicHuesOfFile = (file) => {
  const topics = uniq(map(readJson(new URL(`glossary/${file}`, DATA)), "topic"));
  const withChapterHue = (topic) => [topic, chapterHues[chapterOfTopic[topic]]];
  return map(topics, withChapterHue);
};
const topicHues = fromPairs(flatMap(glossaryFiles, topicHuesOfFile));

const tints = { parts: partHues, chapters: chapterHues, topics: mapValues(topicHues, round) };
writeFileSync(OUTPUT, `${JSON.stringify(tints, null, 2)}\n`);
console.log(
  "stage tints written:",
  Object.keys(partHues).length,
  "stages,",
  Object.keys(chapterHues).length,
  "chapters"
);
