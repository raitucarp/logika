import { flatMap, map, sum } from "lodash-es";
import { describe, expect, it } from "vitest";
import { FORMAT_SEQUENCE, OPENLOGIC_PARTS } from "@/data/catalog";
import { CURRICULUM_NODES, DEPENDENTS, PUBLISHED_SECTIONS } from "@/lib/curriculum/graph";
import { BADGE_DEFINITIONS, CHALLENGE_SECTION, pointsBreakdown, withNewBadges } from "@/lib/gamification";
import {
  chapterPotential,
  formatPoints,
  partPotential,
  roundPoints,
  sectionPotential,
} from "@/lib/gamification/points";
import { DEFAULT_GAMIFICATION } from "@/store/atoms";
import { fingerprint } from "./fingerprint";
import type { ChapterNode, FormatDefinition, PartNode, SectionNode } from "@/data/catalog/types";
import type { BadgeDefinition } from "@/lib/gamification/badge-types";
import type { CurriculumNode } from "@/lib/curriculum/graph-types";

interface Snapshot {
  completedKeys: string[];
  totalXp: number;
  streakDays: number;
  hydrated: boolean;
  lastActiveDate: string;
  streakFreezeAvailable: number;
  unlockedBadges: readonly string[];
  challengesSolved: readonly string[];
  reviewDays: readonly string[];
}

const isLive = ({ status }: SectionNode) => status === "live";
const readLiveSections = ({ sections }: ChapterNode) => sections.filter(isLive);
const createLiveSection = ({ chapters }: PartNode) => flatMap(chapters, readLiveSections);

const liveSections = flatMap(OPENLOGIC_PARTS, createLiveSection);

const createAllKey = ({ id }: SectionNode) => {
  const createFormatKey = ({ slug }: FormatDefinition) => `${id}:${slug}`;
  return FORMAT_SEQUENCE.map(createFormatKey);
};
const allKeys = flatMap(liveSections, createAllKey);
const challengeIds = Object.keys(CHALLENGE_SECTION);

const expectSectionPoints = ({ id }: SectionNode) => {
  const expectFormatPoints = ({ slug, xp }: FormatDefinition) =>
    expect(formatPoints(id, slug)).toBeGreaterThanOrEqual(roundPoints(xp));
  return FORMAT_SEQUENCE.forEach(expectFormatPoints);
};
const readChapterPotentials = ({ chapters }: PartNode) => chapters.map(chapterPotential);

describe("points", () => {
  it("never pays a format less than its base value", () => {
    liveSections.forEach(expectSectionPoints);
  });

  it("adds a breakdown up to its total", () => {
    const progress = { completedKeys: allKeys, challengesSolved: challengeIds };
    const { formats, challenges, stars, bonuses, total } = pointsBreakdown(progress, {});
    expect(total).toBe(formats + challenges + stars + bonuses);
    expect(stars).toBe(0);
    expect(bonuses).toBeGreaterThan(0);
  });

  it("keeps every topic, chapter and stage worth unchanged", () => {
    const topicWorth = liveSections.map(sectionPotential);
    const chapterWorth = flatMap(OPENLOGIC_PARTS, readChapterPotentials);
    const stageWorth = OPENLOGIC_PARTS.map(partPotential);
    expect({ total: sum(stageWorth), digest: fingerprint([topicWorth, chapterWorth, stageWorth]) }).toMatchSnapshot();
  });
});

const summarizeBadge = ({ id, rarity, scope, hidden }: BadgeDefinition) => [id, rarity.id, scope, hidden];
const readUnlockedBadges = (snapshot: Snapshot) => map(withNewBadges(snapshot).newBadges, "id");
const createPublishedId = ({ id }: CurriculumNode) => map(PUBLISHED_SECTIONS[id], "id");

describe("badges and the curriculum graph", () => {
  it("keeps every badge's rarity and scope unchanged", () => {
    const badgeSummary = BADGE_DEFINITIONS.map(summarizeBadge);
    expect(badgeSummary).toMatchSnapshot();
  });

  it("unlocks the same badges for the same progress", () => {
    const someProgress = { ...DEFAULT_GAMIFICATION, completedKeys: allKeys.slice(0, 40), totalXp: 900, streakDays: 3 };
    const fullProgress = {
      ...DEFAULT_GAMIFICATION,
      completedKeys: allKeys,
      challengesSolved: challengeIds,
      totalXp: 1e6,
    };
    const unlocked = [someProgress, fullProgress].map(readUnlockedBadges);
    expect(unlocked).toMatchSnapshot();
  });

  it("keeps the chapter graph unchanged", () => {
    const publishedIds = CURRICULUM_NODES.map(createPublishedId);
    expect({ chapters: CURRICULUM_NODES.length, digest: fingerprint([publishedIds, DEPENDENTS]) }).toMatchSnapshot();
  });
});
