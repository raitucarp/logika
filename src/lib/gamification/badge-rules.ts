import { match } from "ts-pattern";
import { find } from "lodash-es";
import { FORMAT_SEQUENCE, getLiveSections, getSectionFormats } from "@/data/catalog";
import { isKeyOfFormat, isKeyOfSection } from "@/lib/completion-key";
import { CURRICULUM_NODES, membersOfEntry } from "@/lib/curriculum/graph";
import {
  UNDERSTOOD_LEVEL,
  entriesLevel,
  nodeReady,
  sectionLevel,
  type ChapterLevels,
  type MasteryLevel,
} from "@/lib/curriculum/mastery";
import { allCoreChapters, coreChaptersOf, pathEntries } from "./badge-chapters";
import type { BadgeContext, BadgeRule } from "./badge-rule-types";
import { chapterPerfect, perfectGameCount } from "./points-earned";
import { constant } from "lodash-es";
import type { CurriculumNode } from "@/lib/curriculum/graph-types";
import type {
  WhenAllPartsLevelInput,
  WhenAnyOfInput,
  WhenChaptersLevelInput,
  WhenChaptersPerfectInput,
  WhenCompletedCountInput,
  WhenFormatsAllInput,
  WhenPartLevelInput,
  WhenPathLevelInput,
  WhenSecretInput,
  WhenSectionCompleteInput,
  WhenSectionFormatsInput,
  WhenSectionsLevelInput,
} from "./badge-rules-types";

export * from "./badge-rule-types";
export * from "./badge-chapters";

const FORMAT_COUNT = FORMAT_SEQUENCE.length;

/** How many formats a topic offers; a topic not yet published counts every format. */
const offeredFormatCount = (sectionId: string): number => {
  const section = find(getLiveSections(), { id: sectionId });
  return section ? getSectionFormats(section).length : FORMAT_COUNT;
};

const countSectionCompletions = (completedKeys: readonly string[], sectionId: string): number => {
  const isKeyOfSectionCompletionKey = (completionKey: string) => isKeyOfSection(completionKey, sectionId);
  return completedKeys.filter(isKeyOfSectionCompletionKey).length;
};

const chaptersReachLevel = (entries: readonly string[], level: MasteryLevel, levels: ChapterLevels): boolean => {
  if (entries.length === 0) return false;
  const entryMembers = entries.map(membersOfEntry);
  return entriesLevel(entryMembers, levels) >= level;
};

export function evaluateBadgeRule(rule: BadgeRule, badgeContext: BadgeContext): boolean {
  const { snapshot, progress, gameStars, games, secrets } = badgeContext;
  const { completedKeys, totalXp, challengesSolved, streakDays } = snapshot;
  const { levels } = progress;
  const evaluateSubRule = (subRule: BadgeRule) => evaluateBadgeRule(subRule, badgeContext);
  const isCompletedFormat = (formatSlug: string) => {
    const isKeyOfFormatCompletionKey = (completionKey: string) => isKeyOfFormat(completionKey, formatSlug);
    return completedKeys.some(isKeyOfFormatCompletionKey);
  };
  const isShortcutTaken = () => {
    const isUnderstoodButUnready = ({ id }: CurriculumNode) => levels[id] >= UNDERSTOOD_LEVEL && !nodeReady(id, levels);
    return CURRICULUM_NODES.some(isUnderstoodButUnready);
  };
  const whenCompletedCount = ({ min }: WhenCompletedCountInput) => completedKeys.length >= min;
  const whenTotalXp = ({ min }: WhenCompletedCountInput) => totalXp >= min;
  const whenChallengesSolved = ({ min }: WhenCompletedCountInput) => challengesSolved.length >= min;
  const whenStreak = ({ min }: WhenCompletedCountInput) => streakDays >= min;
  const whenGameStars = ({ min }: WhenCompletedCountInput) => gameStars >= min;
  const whenGamesPerfect = ({ min }: WhenCompletedCountInput) => perfectGameCount(games) >= min;
  const whenChaptersPerfect = ({ chapters }: WhenChaptersPerfectInput) => {
    const isPerfectChapter = (chapterId: string) => chapterPerfect(chapterId, games);
    return chapters.every(isPerfectChapter);
  };
  const whenSecret = ({ flag }: WhenSecretInput) => secrets.includes(flag);
  const whenSectionFormats = ({ sectionId, min }: WhenSectionFormatsInput) =>
    countSectionCompletions(completedKeys, sectionId) >= min;
  const whenSectionComplete = ({ sectionId }: WhenSectionCompleteInput) =>
    countSectionCompletions(completedKeys, sectionId) >= offeredFormatCount(sectionId);
  const whenFormatsAll = ({ formats }: WhenFormatsAllInput) => formats.every(isCompletedFormat);
  const whenSectionsLevel = ({ sections, level }: WhenSectionsLevelInput) => {
    const isSectionLevelAboveLevel = (sectionId: string) => sectionLevel(sectionId, progress) >= level;
    return sections.every(isSectionLevelAboveLevel);
  };
  const whenChaptersLevel = ({ chapters, level }: WhenChaptersLevelInput) =>
    chaptersReachLevel(chapters, level, levels);
  const whenPartLevel = ({ part, level }: WhenPartLevelInput) => {
    const coreChapters = coreChaptersOf(part);
    return chaptersReachLevel(coreChapters, level, levels);
  };
  const whenAllPartsLevel = ({ level }: WhenAllPartsLevelInput) => {
    const coreChapters = allCoreChapters();
    return chaptersReachLevel(coreChapters, level, levels);
  };
  const whenPathLevel = ({ path, level }: WhenPathLevelInput) => {
    const pathChapters = pathEntries(path);
    return chaptersReachLevel(pathChapters, level, levels);
  };
  const whenAnyOf = ({ rules }: WhenAnyOfInput) => rules.some(evaluateSubRule);
  const whenAllOf = ({ rules }: WhenAnyOfInput) => rules.every(evaluateSubRule);

  return (
    match(rule)
      .with({ type: "completedCount" }, whenCompletedCount)
      .with({ type: "totalXp" }, whenTotalXp)
      .with({ type: "challengesSolved" }, whenChallengesSolved)
      .with({ type: "streak" }, whenStreak)
      .with({ type: "gameStars" }, whenGameStars)
      .with({ type: "gamesPerfect" }, whenGamesPerfect)
      .with({ type: "chaptersPerfect" }, whenChaptersPerfect)
      .with({ type: "secret" }, whenSecret)
      .with({ type: "shortcut" }, isShortcutTaken)
      .with({ type: "sectionFormats" }, whenSectionFormats)
      .with({ type: "sectionComplete" }, whenSectionComplete)
      .with({ type: "formatsAll" }, whenFormatsAll)
      .with({ type: "sectionsLevel" }, whenSectionsLevel)
      .with({ type: "chaptersLevel" }, whenChaptersLevel)
      .with({ type: "partLevel" }, whenPartLevel)
      .with({ type: "allPartsLevel" }, whenAllPartsLevel)
      .with({ type: "pathLevel" }, whenPathLevel)
      .with({ type: "anyOf" }, whenAnyOf)
      .with({ type: "allOf" }, whenAllOf)
      // Rules come from JSON: an unknown type never unlocks anything instead of crashing the profile.
      .otherwise(constant(false))
  );
}
