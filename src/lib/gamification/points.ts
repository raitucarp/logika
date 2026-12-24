/**
 * What whole chapters and stages are worth: their topics' potential plus the bonus they pay once understood
 * or mastered. The per-topic rates live in point-rates.ts.
 */
import { flatMap, keyBy, sumBy, toPairs } from "lodash-es";
import { getSectionFormats, OPENLOGIC_PARTS, type ChapterNode, type PartNode, type SectionNode } from "@/data/catalog";
import { MASTERED_LEVEL, type MasteryLevel } from "@/lib/curriculum/mastery-level";
import {
  POINT_BONUS_RATES,
  WEIGHTS,
  challengePoints,
  formatPoints,
  maxStars,
  roundPoints,
  starPoints,
} from "./point-rates";
import type { FormatDefinition } from "@/data/catalog/types";

export * from "./point-rates";

export type BonusKind = "chapter" | "part";

/** Bonus share a chapter or stage pays once it reaches a level: understood, then mastered on top. */
export const bonusRate = (kind: BonusKind, level: MasteryLevel) => {
  const ratesByLevel = toPairs(POINT_BONUS_RATES[kind]);
  const measureLevelBonus = ([fromLevel, rate]: [string, number]) => (level >= Number(fromLevel) ? rate : 0);
  return sumBy(ratesByLevel, measureLevelBonus);
};

export const liveSectionsOf = (chapter: ChapterNode) => {
  const { sections } = chapter;
  const isLive = ({ status }: SectionNode) => status === "live";
  return sections.filter(isLive);
};

export const liveSectionsOfPart = (part: PartNode) => {
  const { chapters } = part;
  return flatMap(chapters, liveSectionsOf);
};

/** Everything one topic can pay: every format it offers, its lab challenge and every star of its game. */
export const sectionPotential = (section: SectionNode) => {
  const { id } = section;
  const hasChallenge = Boolean(WEIGHTS[id]?.challenge);
  const readFormatPoints = ({ slug }: FormatDefinition) => formatPoints(id, slug);
  const formatsPotential = sumBy(getSectionFormats(section), readFormatPoints);
  const challengePotential = hasChallenge ? challengePoints(id) : 0;
  const starsPotential = maxStars(id) * starPoints(id);
  return formatsPotential + challengePotential + starsPotential;
};

const sectionsPotential = (sections: readonly SectionNode[]) => sumBy(sections, sectionPotential);

export const chapterBonus = (chapter: ChapterNode, level: MasteryLevel) => {
  const liveSections = liveSectionsOf(chapter);
  const rate = bonusRate("chapter", level);
  const bonusPoints = sectionsPotential(liveSections) * rate;
  return roundPoints(bonusPoints);
};

export const partBonus = (part: PartNode, level: MasteryLevel) => {
  const liveSections = liveSectionsOfPart(part);
  const rate = bonusRate("part", level);
  const bonusPoints = sectionsPotential(liveSections) * rate;
  return roundPoints(bonusPoints);
};

/** A chapter's topics plus its mastery bonus; 0 while nothing in it is published. */
export const chapterPotential = (chapter: ChapterNode) => {
  const liveSections = liveSectionsOf(chapter);
  return sectionsPotential(liveSections) + chapterBonus(chapter, MASTERED_LEVEL);
};

/** A stage's chapters (with their bonuses) plus its own mastery bonus. */
export const partPotential = (part: PartNode) => {
  const { chapters } = part;
  return sumBy(chapters, chapterPotential) + partBonus(part, MASTERED_LEVEL);
};

const LIVE_SECTIONS = flatMap(OPENLOGIC_PARTS, liveSectionsOfPart);

export const SECTION_BY_SLUG = keyBy(LIVE_SECTIONS, "slug");
