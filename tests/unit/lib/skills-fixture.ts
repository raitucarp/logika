import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { flatMap, groupBy, map, toLower, uniq } from "lodash-es";
import curriculum from "@/data/curriculum/curriculum.json";
import { foldText } from "@/lib/fold-text";

export interface SkillEvidence {
  readonly challenge?: string;
  readonly gameLevels?: readonly string[];
  readonly reviewCards?: readonly string[];
}

export interface Skill {
  readonly id: string;
  readonly name: string;
  readonly section: string;
  readonly file: string;
  readonly level: string;
  readonly kind: string;
  readonly requires: readonly string[];
  readonly requiresAny?: readonly string[];
  readonly label: string;
  readonly explanation: string;
  readonly jargon: string;
  readonly evidence: SkillEvidence;
}

export interface SkillGroup {
  readonly name: string;
  readonly label: string;
  readonly summary: string;
}

export interface SkillChapter {
  readonly chapter: string;
  readonly group: SkillGroup;
  readonly skills: readonly Skill[];
}

export interface CurriculumSection {
  readonly id: string;
  readonly file: string;
  readonly title: string;
}

export interface ChapterPrerequisite {
  readonly any: readonly string[];
}

export interface CurriculumNode {
  readonly id: string;
  readonly prereqs?: readonly ChapterPrerequisite[];
  readonly name: string;
  readonly title: string;
  readonly sections: readonly CurriculumSection[];
}

export interface Identified {
  readonly id: string;
}

const SKILLS_FOLDER = path.join(process.cwd(), "src", "data", "curriculum", "skills");

/** Technical words a newcomer would not follow: labels and names use the everyday term, the jargon line keeps these. */
export const JARGON_PATTERN = new RegExp(
  "\\b(?:teorema|lema)\\b|sekuen|tablo|tautologi|valuasi|kuantor|predikat|lambda|rekursi|konstanta|aksioma|model|ordinal|kardinal|kanonik|bisimulasi|filtrasi|isomorf|homomorf|injektif|surjektif|bijektif|semantik|sintaks|derivasi|proposisi",
  "iu"
);

export const readJson = (file: string): unknown => JSON.parse(readFileSync(file, "utf8"));
export const isJsonFile = (name: string) => name.endsWith(".json");
const readChapterFile = (name: string) => readJson(path.join(SKILLS_FOLDER, name)) as SkillChapter;
export const chapterFileNames = readdirSync(SKILLS_FOLDER).filter(isJsonFile);
export const chapters = chapterFileNames.map(readChapterFile);
/** The chapter that a skill file holds, by file name. */
export const chapterIdOfFile = (fileName: string) => readChapterFile(fileName).chapter;

/** Robinson arithmetic is called Q; a lone letter in a file name reads as an abbreviation, so it is written out. */
const spellTheoryName = (name: string) => name.replace(/ q$/, " aritmetika robinson");

/** A chapter's skills live in a file named after its Indonesian name: "Sintaks & Semantik Proposisi" → sintaks-dan-semantik-proposisi.json. */
export const fileNameOfChapter = ({ name }: CurriculumNode) =>
  `${spellTheoryName(foldText(name))
    .replaceAll("&", " dan ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}.json`;
const readChapterSkills = ({ skills }: SkillChapter) => skills;
export const allSkills = flatMap(chapters, readChapterSkills);
export const nodes = curriculum.nodes as readonly CurriculumNode[];

const readSectionsOf = ({ sections }: CurriculumNode) => sections;
export const allSections = flatMap(nodes, readSectionsOf);
const readSectionId = ({ id }: CurriculumSection) => id;
export const sectionIds = uniq(map(allSections, readSectionId));
export const sectionsById = groupBy(allSections, readSectionId);

export const firstWord = ({ label }: Skill) => toLower(label.split(" ")[0]);
const isRepeated = (count: number) => count > 1;
const readCountOf = (counts: Readonly<Record<string, number>>) => (key: string) => isRepeated(counts[key]);
export const repeatedKeys = (counts: Readonly<Record<string, number>>) =>
  Object.keys(counts).filter(readCountOf(counts));
export const createSkillCase = (skill: Skill) => [skill.id, skill] as const;
export const createChapterCase = (chapter: SkillChapter) => [chapter.chapter, chapter] as const;
