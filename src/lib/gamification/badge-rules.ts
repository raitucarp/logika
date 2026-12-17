import { match } from "ts-pattern";
import { FORMAT_SEQUENCE } from "@/data/catalog";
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

export * from "./badge-rule-types";
export * from "./badge-chapters";

const FORMAT_COUNT = FORMAT_SEQUENCE.length;

const countSectionCompletions = (completedKeys: readonly string[], sectionId: string): number =>
  completedKeys.filter((completionKey) => isKeyOfSection(completionKey, sectionId)).length;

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
  const isCompletedFormat = (formatSlug: string) =>
    completedKeys.some((completionKey) => isKeyOfFormat(completionKey, formatSlug));
  const isShortcutTaken = () =>
    CURRICULUM_NODES.some(({ id }) => levels[id] >= UNDERSTOOD_LEVEL && !nodeReady(id, levels));

  return match(rule)
    .with({ type: "completedCount" }, ({ min }) => completedKeys.length >= min)
    .with({ type: "totalXp" }, ({ min }) => totalXp >= min)
    .with({ type: "challengesSolved" }, ({ min }) => challengesSolved.length >= min)
    .with({ type: "streak" }, ({ min }) => streakDays >= min)
    .with({ type: "gameStars" }, ({ min }) => gameStars >= min)
    .with({ type: "gamesPerfect" }, ({ min }) => perfectGameCount(games) >= min)
    .with({ type: "chaptersPerfect" }, ({ chapters }) => chapters.every((chapterId) => chapterPerfect(chapterId, games)))
    .with({ type: "secret" }, ({ flag }) => secrets.includes(flag))
    .with({ type: "shortcut" }, isShortcutTaken)
    .with({ type: "sectionFormats" }, ({ sectionId, min }) => countSectionCompletions(completedKeys, sectionId) >= min)
    .with({ type: "sectionComplete" }, ({ sectionId }) => countSectionCompletions(completedKeys, sectionId) >= FORMAT_COUNT)
    .with({ type: "formatsAll" }, ({ formats }) => formats.every(isCompletedFormat))
    .with({ type: "sectionsLevel" }, ({ sections, level }) =>
      sections.every((sectionId) => sectionLevel(sectionId, progress) >= level)
    )
    .with({ type: "chaptersLevel" }, ({ chapters, level }) => chaptersReachLevel(chapters, level, levels))
    .with({ type: "partLevel" }, ({ part, level }) => {
      const coreChapters = coreChaptersOf(part);
      return chaptersReachLevel(coreChapters, level, levels);
    })
    .with({ type: "allPartsLevel" }, ({ level }) => {
      const coreChapters = allCoreChapters();
      return chaptersReachLevel(coreChapters, level, levels);
    })
    .with({ type: "pathLevel" }, ({ path, level }) => {
      const pathChapters = pathEntries(path);
      return chaptersReachLevel(pathChapters, level, levels);
    })
    .with({ type: "anyOf" }, ({ rules }) => rules.some(evaluateSubRule))
    .with({ type: "allOf" }, ({ rules }) => rules.every(evaluateSubRule))
    // Rules come from JSON: an unknown type never unlocks anything instead of crashing the profile.
    .otherwise(() => false);
}
