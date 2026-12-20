#!/usr/bin/env node
/**
 * Builds `src/data/gamification/weights.json`: for every published topic, what its OpenLogic text asks of a
 * reader (words, formulas, definitions, results, proofs, examples), how deep its chapter sits in the skill
 * tree, the level ids of its game and the id of its lab challenge. Points are worked out from these in
 * `src/lib/gamification/points.ts`. Run again whenever a topic is published or OpenLogic changes.
 */
import fs from "fs";
import path from "path";
import { flatMap, fromPairs, keyBy, sumBy } from "lodash-es";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "src/data/gamification/weights.json");
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, file), "utf8"));
const readIfAny = (file) => (fs.existsSync(path.join(ROOT, file)) ? readJson(file) : null);

const parts = readJson("src/data/catalog/parts.json");
const curriculum = readJson("src/data/curriculum/curriculum.json");
const partMap = readJson("src/data/curriculum/overlay.json").partMap;

const pairSectionsWithColumn = (node) => {
  const pairSectionWithColumn = (section) => [`${partMap[node.part]}|${section.file}`, node.column];
  return node.sections.map(pairSectionWithColumn);
};

/** Chapter depth (skill-tree column) per `catalogPartId|texPath`, the way the curriculum graph joins them. */
const depthByFile = fromPairs(flatMap(curriculum.nodes, pairSectionsWithColumn));

const createStripComment = (line) => line.replace(/(^|[^\\])%.*$/, "$1");

const stripComments = (tex) => tex.split("\n").map(createStripComment).join("\n");

const countEnvironment = (tex, names) => {
  const countNamedEnvironment = (name) => (tex.match(new RegExp(`\\\\begin\\{${name}\\*?\\}`, "g")) ?? []).length;
  return sumBy(names, countNamedEnvironment);
};

/** What the text asks of a reader; prose is counted after control words are taken out. */
const signalsOf = (texPath) => {
  const file = path.join(ROOT, "OpenLogic", texPath);
  const tex = fs.existsSync(file) ? stripComments(fs.readFileSync(file, "utf8")) : "";
  return {
    words: (tex.replace(/\\[a-zA-Z]+/g, " ").match(/[A-Za-z]{2,}/g) ?? []).length,
    formulas: (tex.match(/\$[^$]+\$/g) ?? []).length + countEnvironment(tex, ["align", "equation", "gather"]),
    definitions: countEnvironment(tex, ["defn"]),
    results: countEnvironment(tex, ["thm", "prop", "lem", "cor"]),
    proofs: countEnvironment(tex, ["proof"]),
    examples: countEnvironment(tex, ["ex"]),
  };
};

const challengeOf = (slug) => {
  const raw = fs.existsSync(path.join(ROOT, `src/data/topics/${slug}.json`))
    ? fs.readFileSync(path.join(ROOT, `src/data/topics/${slug}.json`), "utf8")
    : "";
  return raw.match(/"challengeId":\s*"([^"]+)"/)?.[1] ?? null;
};

const listPartSections = (part) => {
  const listChapterSections = (chapter) => {
    const pairSectionWithPart = (section) => ({ part, section });
    return chapter.sections.map(pairSectionWithPart);
  };
  return flatMap(part.chapters, listChapterSections);
};
const isLive = ({ section }) => section.status === "live";

const live = flatMap(parts, listPartSections).filter(isLive);

const createLevel = (level) => level.id;
const createSection = ({ part, section }) => ({
  id: section.id,
  depth: depthByFile[`${part.id}|${section.texPath}`] ?? 0,
  signals: signalsOf(section.texPath),
  levels: (readIfAny(`src/data/games/${section.slug}.json`)?.levels ?? []).map(createLevel),
  challenge: challengeOf(section.slug),
});

const sections = live.map(createSection);

const isWordsOfZero = (section) => section.signals.words === 0;
const readSectionId = (section) => section.id;

const missing = sections.filter(isWordsOfZero).map(readSectionId);
if (missing.length > 0) console.warn(`No OpenLogic text found for: ${missing.join(", ")}`);

fs.writeFileSync(OUT, `${JSON.stringify(keyBy(sections, "id"), null, 1)}\n`);

const countSectionLevels = (section) => section.levels.length;
console.log(`weights.json: ${sections.length} topics, ${sumBy(sections, countSectionLevels)} game levels`);
