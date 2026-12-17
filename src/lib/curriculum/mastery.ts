/**
 * How far a learner has come in each chapter, and whether a chapter is ready by its prerequisites.
 * Nothing is ever locked: an unready chapter can still be opened, and doing so is a "jalan pintas".
 */
import { countBy, every, fromPairs, groupBy, map, mapValues, max, min, some } from "lodash-es";
import { match } from "ts-pattern";
import { FORMAT_SEQUENCE, PATHWAY_GROUPS, type SectionNode } from "@/data/catalog";
import { parseCompletionKey } from "@/lib/completion-key";
import { CURRICULUM_NODES, NODE_BY_ID, PUBLISHED_SECTIONS, PUBLISHED_SECTION_BY_OL_ID, type PrereqClause } from "./graph";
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

export * from "./mastery-level";

const FORMAT_COUNT = FORMAT_SEQUENCE.length;
const NO_FORMATS: readonly string[] = [];

const GROUP_OF_FORMAT = fromPairs(
  PATHWAY_GROUPS.flatMap(({ slugs, key }) => slugs.map((formatSlug): [string, string] => [formatSlug, key]))
);

const sectionIdOf = (completionKey: string) => {
  const { sectionId } = parseCompletionKey(completionKey);
  return sectionId;
};

const formatSlugOf = (completionKey: string) => {
  const { formatSlug } = parseCompletionKey(completionKey);
  return formatSlug;
};

export const formatsBySection = (completedKeys: readonly string[]): FormatsBySection => {
  const keysBySection = groupBy(completedKeys, sectionIdOf);
  return mapValues(keysBySection, (sectionKeys) => map(sectionKeys, formatSlugOf));
};

export const topicLevel = (formats: readonly string[] = NO_FORMATS): MasteryLevel => {
  const { length: formatsDone } = formats;
  const groupCounts = countBy(formats, (formatSlug) => GROUP_OF_FORMAT[formatSlug]);
  const isComplete = formatsDone >= FORMAT_COUNT;
  const isEveryGroupTouched = every(PATHWAY_GROUPS, ({ key }) => groupCounts[key] > 0);
  const isTouched = formatsDone > 0;
  const topicProgress = { isComplete, isEveryGroupTouched, isTouched };
  return match(topicProgress)
    .returnType<MasteryLevel>()
    .with({ isComplete: true }, () => MASTERED_LEVEL)
    .with({ isEveryGroupTouched: true }, () => UNDERSTOOD_LEVEL)
    .with({ isTouched: true }, () => TRACED_LEVEL)
    .otherwise(() => UNTOUCHED_LEVEL);
};

/** A chapter is as far along as its least-studied published topic; touching any topic counts as level 1. */
export const chapterLevel = (sections: readonly SectionNode[], done: FormatsBySection): MasteryLevel => {
  const topicLevels = sections.map(({ id }) => topicLevel(done[id]));
  const lowestLevel = min(topicLevels) ?? UNTOUCHED_LEVEL;
  const isAnyTopicTouched = some(topicLevels, (level) => level > UNTOUCHED_LEVEL);
  const touchedFallback = isAnyTopicTouched ? TRACED_LEVEL : UNTOUCHED_LEVEL;
  return lowestLevel > UNTOUCHED_LEVEL ? lowestLevel : touchedFallback;
};

export const buildProgress = (completedKeys: readonly string[]): LearnerProgress => {
  const done = formatsBySection(completedKeys);
  const levelPairs = CURRICULUM_NODES.map(({ id }): [string, MasteryLevel] => {
    const publishedSections = PUBLISHED_SECTIONS[id];
    const level = chapterLevel(publishedSections, done);
    return [id, level];
  });
  const levels = fromPairs(levelPairs);
  return { done, levels };
};

/** Level of one OpenLogic section; 0 while it is unpublished. */
export const sectionLevel = (olSectionId: string, progress: LearnerProgress): MasteryLevel => {
  const section = PUBLISHED_SECTION_BY_OL_ID[olSectionId];
  if (!section) return UNTOUCHED_LEVEL;
  const { id } = section;
  const { done } = progress;
  return topicLevel(done[id]);
};

const isUnpublished = (chapterId: string) => (PUBLISHED_SECTIONS[chapterId]?.length ?? 0) === 0;

/** A clause holds once one of its chapters is understood; one still unpublished never holds anyone back. */
export const clauseMet = (clause: PrereqClause, levels: ChapterLevels): boolean => {
  const { any } = clause;
  return any.some((chapterId) => levels[chapterId] >= UNDERSTOOD_LEVEL || isUnpublished(chapterId));
};

export const nodeReady = (chapterId: string, levels: ChapterLevels): boolean => {
  const { prereqs } = NODE_BY_ID[chapterId];
  const requiredClauses = prereqs.filter(({ strength }) => strength === "wajib");
  return requiredClauses.every((clause) => clauseMet(clause, levels));
};

export const nodeStatus = (chapterId: string, levels: ChapterLevels): NodeStatus => {
  if (isUnpublished(chapterId)) return "belum-terbit";
  const isReady = nodeReady(chapterId, levels);
  const chapterMastery = levels[chapterId];
  return match<MasteryLevel, NodeStatus>(chapterMastery)
    .with(MASTERED_LEVEL, () => "dikuasai")
    .with(UNDERSTOOD_LEVEL, () => "dipahami")
    .with(TRACED_LEVEL, () => (isReady ? "dijejak" : "jalan-pintas"))
    .otherwise(() => (isReady ? "siap" : "belum-siap"));
};

/** Lowest level across a set of chapters, with `@group` entries taking their best member. */
export const entriesLevel = (entries: readonly (readonly string[])[], levels: ChapterLevels): MasteryLevel => {
  const levelOf = (chapterId: string) => levels[chapterId] ?? UNTOUCHED_LEVEL;
  const bestOfEntry = (members: readonly string[]) => max(members.map(levelOf)) ?? UNTOUCHED_LEVEL;
  const entryLevels = entries.map(bestOfEntry);
  return min(entryLevels) ?? UNTOUCHED_LEVEL;
};
