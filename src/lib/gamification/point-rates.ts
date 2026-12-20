/**
 * What each piece of content is worth. A topic's worth follows from its OpenLogic text (how many definitions,
 * results, proofs, examples, formulas and words it asks a reader to work through) and from how deep its chapter
 * sits in the skill tree, so a dense, late topic pays more than a light, early one. Every multiplier is at
 * least 1: no format ever pays less than its base value. Signals come from `scripts/gamification/weigh-sections.mjs`.
 */
import { clamp, flatMap, fromPairs, keyBy, values } from "lodash-es";
import rules from "@/data/gamification/points.json";
import weightsData from "@/data/gamification/weights.json";
import { FORMAT_SEQUENCE, type FormatSlug } from "@/data/catalog";

interface SectionSignals {
  readonly words: number;
  readonly formulas: number;
  readonly definitions: number;
  readonly results: number;
  readonly proofs: number;
  readonly examples: number;
}

interface SectionWeight {
  readonly id: string;
  readonly depth: number;
  readonly signals: SectionSignals;
  readonly levels: readonly string[];
  readonly challenge: string | null;
}

export const WEIGHTS: Readonly<Record<string, SectionWeight>> = weightsData;
const FORMAT_BY_SLUG = keyBy(FORMAT_SEQUENCE, "slug");
const { signals: SIGNAL_RATES, density, bonus, roundTo, depthStep, challengeBase, starBase, starsPerLevel } = rules;
const POINT_LOCALE = "id-ID";
const NEUTRAL_MULTIPLIER = 1;
export const POINT_BONUS_RATES = bonus;

/** Large totals read better grouped the Indonesian way (12.345). */
export const formatPointCount = (pointCount: number) => pointCount.toLocaleString(POINT_LOCALE);

export const roundPoints = (rawPoints: number) => Math.round(rawPoints / roundTo) * roundTo;

/** How much the topic's text asks of a reader, in rough "units of study". */
export const sectionScore = (sectionId: string) => {
  const sectionWeight = WEIGHTS[sectionId];
  if (!sectionWeight) return 0;
  const { signals } = sectionWeight;
  const { words, formulas, definitions, results, proofs, examples } = signals;
  const { wordsPerUnit, formulasPerUnit, definition, result, proof, example } = SIGNAL_RATES;
  const readingUnits = words / wordsPerUnit + formulas / formulasPerUnit;
  const reasoningUnits = definitions * definition + results * result + proofs * proof + examples * example;
  return readingUnits + reasoningUnits;
};

/** Density (1 up to 1 + span) times depth (one step per skill-tree column). */
export const sectionMultiplier = (sectionId: string) => {
  const { cap, span } = density;
  const depth = WEIGHTS[sectionId]?.depth ?? 0;
  const score = sectionScore(sectionId);
  const cappedScore = clamp(score, 0, cap);
  const densityMultiplier = NEUTRAL_MULTIPLIER + (cappedScore / cap) * span;
  const depthMultiplier = NEUTRAL_MULTIPLIER + depthStep * depth;
  return densityMultiplier * depthMultiplier;
};

export const formatPoints = (sectionId: string, slug: FormatSlug | string) => {
  const baseXp = FORMAT_BY_SLUG[slug]?.xp ?? 0;
  const weightedXp = baseXp * sectionMultiplier(sectionId);
  return roundPoints(weightedXp);
};

export const challengePoints = (sectionId: string | undefined) => {
  const multiplier = sectionId ? sectionMultiplier(sectionId) : NEUTRAL_MULTIPLIER;
  return roundPoints(challengeBase * multiplier);
};

export const starPoints = (sectionId: string) => Math.round(starBase * sectionMultiplier(sectionId));

export const STARS_PER_LEVEL = starsPerLevel;

/** A day on which the reader finished the short Ulang Ingat practice. */
export const REVIEW_DAY_POINTS = rules.reviewDay;

export const maxStars = (sectionId: string) => {
  const levelCount = WEIGHTS[sectionId]?.levels.length ?? 0;
  return levelCount * STARS_PER_LEVEL;
};

const createChallengeEntry = ({ challenge, id }: SectionWeight): [string, string][] =>
  challenge ? [[challenge, id]] : [];

/** Lab challenge id → the topic it belongs to. */
export const CHALLENGE_SECTION: Readonly<Record<string, string>> = fromPairs(
  flatMap(values(WEIGHTS), createChallengeEntry)
);

/** What solving this lab challenge pays, weighted by its topic. */
export const pointsOfChallenge = (challengeId: string) => challengePoints(CHALLENGE_SECTION[challengeId]);
