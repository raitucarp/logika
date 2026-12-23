/**
 * The skill links read at a coarser grain: every requirement that crosses from one chapter (or part) to another,
 * counted per pair, so many thin links become one stroke whose weight says how many it carries.
 */
import { countBy, flatMap, fromPairs, map, reduce, toPairs, values, split, filter } from "lodash-es";
import { NODE_BY_ID } from "@/lib/curriculum/graph";
import type { SkillChaptersById } from "@/lib/skills/skill-source";
import { requirementsOf } from "@/lib/skills/skill-tree";
import type { Skill, SkillChapter } from "@/lib/skills/skill-types";

export interface WeightedLink {
  readonly from: string;
  readonly to: string;
  readonly weight: number;
}

const PAIR_JOINT = ">";
const NO_TOTALS: Readonly<Record<string, number>> = {};

/** The part a chapter belongs to ("sfr" for "sfr.fun"). */
export const partOfChapter = (chapterId: string) => NODE_BY_ID[chapterId]?.part ?? chapterId;

/** Which chapter each skill belongs to. */
export const chapterOfEverySkill = (chapters: SkillChaptersById) => {
  const pairSkillsWithChapter = ({ chapter, skills }: SkillChapter) => {
    const pairWithChapter = ({ id }: Skill): [string, string] => [id, chapter];
    return map(skills, pairWithChapter);
  };
  return fromPairs(flatMap(values(chapters), pairSkillsWithChapter));
};

const splitPair = ([pair, weight]: [string, number]): WeightedLink => {
  const [from, to] = split(pair, PAIR_JOINT);
  return { from, to, weight };
};

/** Every link between two different chapters, counted per ordered pair of chapters. */
export const chapterLinksOf = (chapters: SkillChaptersById): readonly WeightedLink[] => {
  const chapterOfSkill = chapterOfEverySkill(chapters);
  const pairsOfChapter = ({ chapter, skills }: SkillChapter) => {
    const pairsOfSkill = (skill: Skill) => {
      const pairWithRequirement = (requirementId: string) => `${chapterOfSkill[requirementId]}${PAIR_JOINT}${chapter}`;
      const isForeign = (requirementId: string) => chapterOfSkill[requirementId] !== chapter;
      return map(filter(requirementsOf(skill), isForeign), pairWithRequirement);
    };
    return flatMap(skills, pairsOfSkill);
  };
  return map(toPairs(countBy(flatMap(values(chapters), pairsOfChapter))), splitPair);
};

/** The chapter links regrouped by part, keeping only those that cross from one part to another. */
export const partLinksOf = (chapterLinks: readonly WeightedLink[]): readonly WeightedLink[] => {
  const crossesParts = ({ from, to }: WeightedLink) => partOfChapter(from) !== partOfChapter(to);
  const partPairOf = ({ from, to }: WeightedLink) => `${partOfChapter(from)}${PAIR_JOINT}${partOfChapter(to)}`;
  const crossing = filter(chapterLinks, crossesParts);
  const addWeight = (totals: Readonly<Record<string, number>>, link: WeightedLink) => {
    const pair = partPairOf(link);
    return { ...totals, [pair]: (totals[pair] ?? 0) + link.weight };
  };
  return map(toPairs(reduce(crossing, addWeight, NO_TOTALS)), splitPair);
};
