import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { countBy, flatMap, map, sortBy, toLower } from "lodash-es";
import { describe, expect, it } from "vitest";
import parts from "@/data/catalog/parts.json";
import { GLOSSARY_ENTRIES } from "@/data/glossary";
import {
  allSections,
  allSkills,
  chapterFileNames,
  chapterIdOfFile,
  chapters,
  createChapterCase,
  createSkillCase,
  fileNameOfChapter,
  firstWord,
  isJsonFile,
  JARGON_PATTERN,
  nodes,
  readJson,
  repeatedKeys,
  sectionIds,
  sectionsById,
  type CurriculumNode,
  type CurriculumSection,
  type Identified,
  type Skill,
} from "./skills-fixture";

interface Realm {
  readonly realmName: string;
}

const GAMES_FOLDER = path.join(process.cwd(), "src", "data", "games");
const TOPICS_FOLDER = path.join(process.cwd(), "src", "data", "topics");
const LABEL_LIMIT = 64;
const LEVELS = ["mengenali", "menerapkan", "menalar"];
const VERB_PREFIX = /^(Me|Ber|Ter)\p{Ll}+/u;
/** A capital after the first word means a name or an abbreviation, which belongs in the jargon line. */
const CAPITAL_AFTER_FIRST_WORD = /\s\S*\p{Lu}/u;
/** Verbs that name no particular action: each skill needs the verb for what it really does. */
const GENERIC_VERBS = [
  "menilai",
  "memahami",
  "mengetahui",
  "mengerti",
  "mempelajari",
  "menguasai",
  "membuktikan",
  "membedakan",
  "menjelaskan",
  "menentukan",
  "memeriksa",
  "mengenali",
];

const readNodeNames = ({ name, title }: CurriculumNode) => [name, title];
const readSectionTitle = ({ title }: CurriculumSection) => title;
const readRealmName = ({ realmName }: Realm) => realmName;
const forbiddenLabels = new Set(
  map([...flatMap(nodes, readNodeNames), ...map(allSections, readSectionTitle), ...map(parts, readRealmName)], toLower)
);

const readGlossaryId = ({ id }: Identified) => id;
const glossaryIds = new Set(map(GLOSSARY_ENTRIES, readGlossaryId));

const readTopicText = (name: string) => readFileSync(path.join(TOPICS_FOLDER, name), "utf8");
const topicText = readdirSync(TOPICS_FOLDER).filter(isJsonFile).map(readTopicText).join("\n");

const readSkillId = ({ id }: Skill) => id;
const readLabel = ({ label }: Skill) => toLower(label);
const readSkillSection = ({ section }: Skill) => section;

const gameLevelExists = (reference: string) => {
  const [slug, levelId] = reference.split("/");
  const file = path.join(GAMES_FOLDER, `${slug}.json`);
  if (!existsSync(file)) return false;
  const { levels } = readJson(file) as { readonly levels: readonly Identified[] };
  const hasLevelId = ({ id }: Identified) => id === levelId;
  return levels.some(hasLevelId);
};
const glossaryEntryExists = (cardId: string) => glossaryIds.has(cardId);
const challengeExists = (challengeId: string) => topicText.includes(`"challengeId": "${challengeId}"`);

describe("skill tree skills", () => {
  it("gives every section of every chapter at least one skill", () => {
    const covered = new Set(map(allSkills, readSkillSection));
    const isUncovered = (sectionId: string) => !covered.has(sectionId);
    expect(sectionIds.filter(isUncovered)).toEqual([]);
  });

  it("names each chapter file after the chapter, in full words", () => {
    const pairFileWithChapter = (fileName: string) => [chapterIdOfFile(fileName), fileName];
    const pairChapterWithFile = (node: CurriculumNode) => [node.id, fileNameOfChapter(node)];
    const byChapterId = ([chapterId]: readonly string[]) => chapterId;
    const actual = sortBy(map(chapterFileNames, pairFileWithChapter), byChapterId);
    expect(actual).toEqual(sortBy(map(nodes, pairChapterWithFile), byChapterId));
  });

  it("uses each skill id and each label once across the tree", () => {
    expect(repeatedKeys(countBy(allSkills, readSkillId))).toEqual([]);
    expect(repeatedKeys(countBy(allSkills, readLabel))).toEqual([]);
  });

  it.each(chapters.map(createChapterCase))("gives each skill of %s its own verb", (_, chapter) => {
    expect(repeatedKeys(countBy(chapter.skills, firstWord))).toEqual([]);
    expect(chapter.group.label).toMatch(VERB_PREFIX);
    expect(chapter.group.label).not.toMatch(JARGON_PATTERN);
  });

  it.each(allSkills.map(createSkillCase))("keeps %s readable and traceable", (_, skill) => {
    const { section, file, level, label, explanation, jargon, evidence } = skill;
    const { challenge, gameLevels = [], reviewCards = [] } = evidence;
    expect(label).toMatch(VERB_PREFIX);
    expect(label.length).toBeLessThanOrEqual(LABEL_LIMIT);
    expect(GENERIC_VERBS).not.toContain(firstWord(skill));
    expect(label).not.toMatch(CAPITAL_AFTER_FIRST_WORD);
    expect(label).not.toMatch(JARGON_PATTERN);
    expect(forbiddenLabels.has(toLower(label))).toBe(false);
    expect(LEVELS).toContain(level);
    expect(explanation).toMatch(/\.$/);
    expect(jargon.length).toBeGreaterThan(0);
    expect(map(sectionsById[section], "file")).toContain(file);
    expect(gameLevels.every(gameLevelExists)).toBe(true);
    expect(reviewCards.every(glossaryEntryExists)).toBe(true);
    expect(challenge === undefined || challengeExists(challenge)).toBe(true);
  });
});
