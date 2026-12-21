"use client";

import { useEffect, useMemo, useState } from "react";
import { flatMap, fromPairs, keyBy, map, values } from "lodash-es";
import { useAtomValue } from "jotai";
import { gamificationAtom } from "@/store/atoms";
import { readGameStarsBySlug, type GameStarsBySlug } from "@/lib/gamification";
import { buildProgress, sectionLevel } from "@/lib/curriculum/mastery";
import { PUBLISHED_SECTION_BY_OPEN_LOGIC_ID } from "@/lib/curriculum/graph";
import { readReviewRecords } from "@/lib/review/review-store";
import type { ReviewCardRecord } from "@/lib/database";
import { loadEverySkillChapter, type SkillChaptersById } from "@/lib/skills/skill-source";
import { buildOwnership, type OwnershipById } from "@/lib/skills/skill-tree";
import type { Skill, SkillChapter, SkillSignals } from "@/lib/skills/skill-types";
import type { SkillLookup } from "./SkillCardParts";

export interface SkillTreeModel {
  /** Null until the skill files have arrived. */
  readonly chapters: SkillChaptersById | null;
  readonly ownership: OwnershipById;
  readonly lookup: SkillLookup;
}

const NO_STARS: GameStarsBySlug = {};
const NO_BOXES: Readonly<Record<string, number>> = {};
const NO_OWNERSHIP: OwnershipById = {};
const NO_LOOKUP: SkillLookup = { skillsById: {}, chapterOfSkill: {} };

const pairCardWithBox = ({ cardId, box }: ReviewCardRecord): [string, number] => [cardId, box];
const keyBoxesByCard = (records: readonly ReviewCardRecord[]) => fromPairs(map(records, pairCardWithBox));
const isPublishedSection = (openLogicSectionId: string) =>
  PUBLISHED_SECTION_BY_OPEN_LOGIC_ID[openLogicSectionId] !== undefined;

const pairSkillsWithChapter = ({ chapter, skills }: SkillChapter) => {
  const pairWithChapter = ({ id }: Skill): [string, string] => [id, chapter];
  return map(skills, pairWithChapter);
};
const readSkills = ({ skills }: SkillChapter) => skills;
const buildLookup = (chapters: SkillChaptersById): SkillLookup => ({
  skillsById: keyBy(flatMap(values(chapters), readSkills), "id"),
  chapterOfSkill: fromPairs(flatMap(values(chapters), pairSkillsWithChapter)),
});

/** The skill files and the Ulang Ingat boxes, both read once the page runs in the browser. */
function useLoadedSources() {
  const [chapters, setChapters] = useState<SkillChaptersById | null>(null);
  const [reviewBoxes, setReviewBoxes] = useState(NO_BOXES);
  const loadSources = () => {
    void loadEverySkillChapter().then(setChapters);
    const keepBoxes = (records: readonly ReviewCardRecord[]) => setReviewBoxes(keyBoxesByCard(records));
    void readReviewRecords().then(keepBoxes);
  };
  useEffect(loadSources, []);
  return { chapters, reviewBoxes };
}

/** Every skill of the tree with where the reader stands in it, from formats, labs, games and review. */
export function useSkillTree(): SkillTreeModel {
  const { hydrated, completedKeys, challengesSolved } = useAtomValue(gamificationAtom);
  const { chapters, reviewBoxes } = useLoadedSources();

  const signals = useMemo((): SkillSignals => {
    const progress = buildProgress(completedKeys);
    const sectionLevelOf = (openLogicSectionId: string) => sectionLevel(openLogicSectionId, progress);
    // Game stars live in local storage, which only exists once progress has loaded in the browser.
    const gameStars = hydrated ? readGameStarsBySlug() : NO_STARS;
    const solved = new Set(challengesSolved);
    return { sectionLevelOf, isPublished: isPublishedSection, challengesSolved: solved, gameStars, reviewBoxes };
  }, [hydrated, completedKeys, challengesSolved, reviewBoxes]);

  const ownership = useMemo(() => (chapters ? buildOwnership(chapters, signals) : NO_OWNERSHIP), [chapters, signals]);
  const lookup = useMemo(() => (chapters ? buildLookup(chapters) : NO_LOOKUP), [chapters]);
  return { chapters, ownership, lookup };
}
