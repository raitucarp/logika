/**
 * How far a learner has come in each chapter, and whether a chapter is ready by its prerequisites.
 * Nothing is ever locked: an unready chapter can still be opened, and doing so is a "jalan pintas".
 */
import { constant, countBy, every, fromPairs, groupBy, map, mapValues, max, min, some } from "lodash-es";
import { match } from "ts-pattern";
import { FORMAT_SEQUENCE, getSectionFormats, PATHWAY_GROUPS, type SectionNode } from "@/data/catalog";
import { parseCompletionKey } from "@/lib/completion-key";
import {
  CURRICULUM_NODES,
  NODE_BY_ID,
  PUBLISHED_SECTIONS,
  PUBLISHED_SECTION_BY_OPEN_LOGIC_ID,
  type PrerequisiteClause,
} from "./graph";
import {
  MASTERED_LEVEL,
  TRACED_LEVEL,
  UNDERSTOOD_LEVEL,
  UNTOUCHED_LEVEL,
  type ChapterLevels,
  type FormatsBySection,
  type LearnerProgress,
  type MasteryLevel,
  type NodeStatus,
} from "./mastery-level";
import type { PathwayGroup } from "@/data/catalog";
import type { FormatSlug } from "@/data/catalog/types";
import type { CurriculumNode } from "./graph-types";

export * from "./mastery-level";

const FORMAT_COUNT = FORMAT_SEQUENCE.length;
const NO_FORMATS: readonly string[] = [];

const createGroupEntries = ({ slugs, key }: PathwayGroup) => {
  const createGroupEntry = (formatSlug: FormatSlug): [string, string] => [formatSlug, key];
  return slugs.map(createGroupEntry);
};

const GROUP_OF_FORMAT = fromPairs(PATHWAY_GROUPS.flatMap(createGroupEntries));

const sectionIdOf = (completionKey: string) => {
  const { sectionId } = parseCompletionKey(completionKey);
  return sectionId;
};

const formatSlugOf = (completionKey: string) => {
  const { formatSlug } = parseCompletionKey(completionKey);
  return formatSlug;
};

const readFormatSlugs = (sectionKeys: string[]) => map(sectionKeys, formatSlugOf);

export const formatsBySection = (completedKeys: readonly string[]): FormatsBySection => {
  const keysBySection = groupBy(completedKeys, sectionIdOf);
  return mapValues(keysBySection, readFormatSlugs);
};

const readFormatGroup = (formatSlug: string) => GROUP_OF_FORMAT[formatSlug];

/** A topic's level from the formats done; `formatCount` is how many it offers, every format unless some are pending. */
export const topicLevel = (formats: readonly string[] = NO_FORMATS, formatCount = FORMAT_COUNT): MasteryLevel => {
  const { length: formatsDone } = formats;
  const groupCounts = countBy(formats, readFormatGroup);
  const isComplete = formatsDone >= formatCount;
  const isGroupTouched = ({ key }: PathwayGroup) => groupCounts[key] > 0;
  const isEveryGroupTouched = every(PATHWAY_GROUPS, isGroupTouched);
  const topicProgress = { isComplete, isEveryGroupTouched, isTouched: formatsDone > 0 };
  return match(topicProgress)
    .returnType<MasteryLevel>()
    .with({ isComplete: true }, constant(MASTERED_LEVEL))
    .with({ isEveryGroupTouched: true }, constant(UNDERSTOOD_LEVEL))
    .with({ isTouched: true }, constant(TRACED_LEVEL))
    .otherwise(constant(UNTOUCHED_LEVEL));
};

/** One published topic's level, measured against the formats it offers. */
export const sectionTopicLevel = (section: SectionNode, done: FormatsBySection): MasteryLevel =>
  topicLevel(done[section.id], getSectionFormats(section).length);

/** A chapter is as far along as its least-studied published topic; touching any topic counts as level 1. */
export const chapterLevel = (sections: readonly SectionNode[], done: FormatsBySection): MasteryLevel => {
  const createTopicLevel = (section: SectionNode) => sectionTopicLevel(section, done);
  const topicLevels = sections.map(createTopicLevel);
  const lowestLevel = min(topicLevels) ?? UNTOUCHED_LEVEL;
  const isLevelAboveUntouchedLevel = (level: MasteryLevel) => level > UNTOUCHED_LEVEL;
  const isAnyTopicTouched = some(topicLevels, isLevelAboveUntouchedLevel);
  const touchedFallback = isAnyTopicTouched ? TRACED_LEVEL : UNTOUCHED_LEVEL;
  return lowestLevel > UNTOUCHED_LEVEL ? lowestLevel : touchedFallback;
};

export const buildProgress = (completedKeys: readonly string[]): LearnerProgress => {
  const done = formatsBySection(completedKeys);
  const createLevelPair = ({ id }: CurriculumNode): [string, MasteryLevel] => {
    const publishedSections = PUBLISHED_SECTIONS[id];
    const level = chapterLevel(publishedSections, done);
    return [id, level];
  };
  const levelPairs = CURRICULUM_NODES.map(createLevelPair);
  const levels = fromPairs(levelPairs);
  return { done, levels };
};

/** Level of one OpenLogic section; 0 while it is unpublished. */
export const sectionLevel = (openLogicSectionId: string, { done }: LearnerProgress): MasteryLevel => {
  const section = PUBLISHED_SECTION_BY_OPEN_LOGIC_ID[openLogicSectionId];
  if (!section) return UNTOUCHED_LEVEL;
  return sectionTopicLevel(section, done);
};

const isUnpublished = (chapterId: string) => (PUBLISHED_SECTIONS[chapterId]?.length ?? 0) === 0;

/** A clause holds once one of its chapters is understood; one still unpublished never holds anyone back. */
export const clauseMet = (clause: PrerequisiteClause, levels: ChapterLevels): boolean => {
  const { any } = clause;
  const isMetByChapter = (chapterId: string) => levels[chapterId] >= UNDERSTOOD_LEVEL || isUnpublished(chapterId);
  return any.some(isMetByChapter);
};

export const nodeReady = (chapterId: string, levels: ChapterLevels): boolean => {
  const { prereqs } = NODE_BY_ID[chapterId];
  const isWajib = ({ strength }: PrerequisiteClause) => strength === "wajib";
  const requiredClauses = prereqs.filter(isWajib);
  const isClauseMet = (clause: PrerequisiteClause) => clauseMet(clause, levels);
  return requiredClauses.every(isClauseMet);
};

export const nodeStatus = (chapterId: string, levels: ChapterLevels): NodeStatus => {
  if (isUnpublished(chapterId)) return "belum-terbit";
  const isReady = nodeReady(chapterId, levels);
  const chapterMastery = levels[chapterId];
  const whenTracedLevel = () => (isReady ? "dijejak" : "jalan-pintas");
  const otherwiseByReadiness = () => (isReady ? "siap" : "belum-siap");
  return match<MasteryLevel, NodeStatus>(chapterMastery)
    .with(MASTERED_LEVEL, constant("dikuasai"))
    .with(UNDERSTOOD_LEVEL, constant("dipahami"))
    .with(TRACED_LEVEL, whenTracedLevel)
    .otherwise(otherwiseByReadiness);
};

/** Lowest level across a set of chapters, with `@group` entries taking their best member. */
export const entriesLevel = (entries: readonly (readonly string[])[], levels: ChapterLevels): MasteryLevel => {
  const levelOf = (chapterId: string) => levels[chapterId] ?? UNTOUCHED_LEVEL;
  const bestOfEntry = (members: readonly string[]) => max(members.map(levelOf)) ?? UNTOUCHED_LEVEL;
  const entryLevels = entries.map(bestOfEntry);
  return min(entryLevels) ?? UNTOUCHED_LEVEL;
};
