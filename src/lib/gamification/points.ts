/**
 * What each piece of content is worth. A topic's worth follows from its OpenLogic text (how many definitions,
 * results, proofs, examples, formulas and words it asks a reader to work through) and from how deep its chapter
 * sits in the skill tree, so a dense, late topic pays more than a light, early one. Every multiplier is at
 * least 1: no format ever pays less than its base value. Signals come from `scripts/gamification/weigh-sections.mjs`.
 */
import { clamp, flatMap, keyBy, sumBy } from "lodash-es";
import rules from "@/data/gamification/points.json";
import weightsData from "@/data/gamification/weights.json";
import {
  FORMAT_SEQUENCE,
  OPENLOGIC_PARTS,
  type ChapterNode,
  type FormatSlug,
  type PartNode,
  type SectionNode,
} from "@/data/catalog";
import type { MasteryLevel } from "@/lib/curriculum/mastery";

interface SectionWeight {
  id: string;
  depth: number;
  signals: {
    words: number;
    formulas: number;
    definitions: number;
    results: number;
    proofs: number;
    examples: number;
  };
  levels: string[];
  challenge: string | null;
}

export const WEIGHTS = weightsData as Record<string, SectionWeight>;
const FORMAT_BY_SLUG = keyBy(FORMAT_SEQUENCE, "slug");
const { signals: SIG, density, bonus } = rules;

/** Large totals read better grouped the Indonesian way (12.345). */
export const formatPointCount = (n: number) => n.toLocaleString("id-ID");

export const roundPoints = (n: number) =>
  Math.round(n / rules.roundTo) * rules.roundTo;

/** How much the topic's text asks of a reader, in rough "units of study". */
export const sectionScore = (sectionId: string) => {
  const s = WEIGHTS[sectionId]?.signals;
  if (!s) return 0;
  return (
    s.words / SIG.wordsPerUnit +
    s.formulas / SIG.formulasPerUnit +
    s.definitions * SIG.definition +
    s.results * SIG.result +
    s.proofs * SIG.proof +
    s.examples * SIG.example
  );
};

/** Density (1 up to 1 + span) times depth (one step per skill-tree column). */
export const sectionMultiplier = (sectionId: string) =>
  (1 +
    (clamp(sectionScore(sectionId), 0, density.cap) / density.cap) *
      density.span) *
  (1 + rules.depthStep * (WEIGHTS[sectionId]?.depth ?? 0));

export const formatPoints = (sectionId: string, slug: FormatSlug | string) =>
  roundPoints((FORMAT_BY_SLUG[slug]?.xp ?? 0) * sectionMultiplier(sectionId));

export const challengePoints = (sectionId: string | undefined) =>
  roundPoints(
    rules.challengeBase * (sectionId ? sectionMultiplier(sectionId) : 1),
  );

export const starPoints = (sectionId: string) =>
  Math.round(rules.starBase * sectionMultiplier(sectionId));

export const STARS_PER_LEVEL = rules.starsPerLevel;

export const maxStars = (sectionId: string) =>
  (WEIGHTS[sectionId]?.levels.length ?? 0) * STARS_PER_LEVEL;

/** Lab challenge id → the topic it belongs to. */
export const CHALLENGE_SECTION: Record<string, string> = Object.fromEntries(
  Object.values(WEIGHTS).flatMap((w) =>
    w.challenge ? [[w.challenge, w.id]] : [],
  ),
);

/** Bonus share a chapter or stage pays once it reaches a level: understood, then mastered on top. */
export const bonusRate = (kind: "chapter" | "part", level: MasteryLevel) =>
  sumBy(Object.entries(bonus[kind]), ([at, rate]) =>
    level >= Number(at) ? rate : 0,
  );

export const liveSectionsOf = (chapter: ChapterNode) =>
  chapter.sections.filter((s) => s.status === "live");
export const liveSectionsOfPart = (part: PartNode) =>
  flatMap(part.chapters, liveSectionsOf);

/** Everything one topic can pay: all formats, its lab challenge and every star of its game. */
export const sectionPotential = (section: SectionNode) =>
  sumBy(FORMAT_SEQUENCE, (f) => formatPoints(section.id, f.slug)) +
  (WEIGHTS[section.id]?.challenge ? challengePoints(section.id) : 0) +
  maxStars(section.id) * starPoints(section.id);

const sectionsPotential = (sections: SectionNode[]) =>
  sumBy(sections, sectionPotential);

export const chapterBonus = (chapter: ChapterNode, level: MasteryLevel) =>
  roundPoints(
    sectionsPotential(liveSectionsOf(chapter)) * bonusRate("chapter", level),
  );

export const partBonus = (part: PartNode, level: MasteryLevel) =>
  roundPoints(
    sectionsPotential(liveSectionsOfPart(part)) * bonusRate("part", level),
  );

/** A chapter's topics plus its mastery bonus; 0 while nothing in it is published. */
export const chapterPotential = (chapter: ChapterNode) =>
  sectionsPotential(liveSectionsOf(chapter)) + chapterBonus(chapter, 3);

/** A stage's chapters (with their bonuses) plus its own mastery bonus. */
export const partPotential = (part: PartNode) =>
  sumBy(part.chapters, chapterPotential) + partBonus(part, 3);

export const SECTION_BY_SLUG = keyBy(
  flatMap(OPENLOGIC_PARTS, liveSectionsOfPart),
  "slug",
);
