import { flatMap, map } from "lodash-es";
import { describe, expect, it } from "vitest";
import { FORMAT_SEQUENCE } from "@/data/catalog";
import { PUBLISHED_SECTIONS } from "@/lib/curriculum/graph";
import { buildProgress } from "@/lib/curriculum/mastery";
import { evaluateBadgeRule, type BadgeContext, type BadgeRule } from "@/lib/gamification/badge-rules";
import { DEFAULT_GAMIFICATION, type GamificationSnapshot } from "@/store/atoms";
import type { FormatSlug, SectionNode } from "@/data/catalog/types";

const ALL_FORMATS = map(FORMAT_SEQUENCE, "slug");
const [firstSetSection] = PUBLISHED_SECTIONS["sfr.set"];

const createFullSectionKey = (formatSlug: FormatSlug) => `${firstSetSection.id}:${formatSlug}`;
const fullSectionKeys = ALL_FORMATS.map(createFullSectionKey);

const contextOf = (snapshotChanges: Partial<GamificationSnapshot>, otherSignals: Partial<BadgeContext> = {}) => {
  const snapshot = { ...DEFAULT_GAMIFICATION, ...snapshotChanges };
  const { completedKeys } = snapshot;
  const progress = buildProgress(completedKeys);
  const baseContext: BadgeContext = { snapshot, progress, gameStars: 0, games: {}, secrets: [] };
  return { ...baseContext, ...otherSignals };
};

const met = (rule: BadgeRule, badgeContext: BadgeContext) => evaluateBadgeRule(rule, badgeContext);

const createSectionKeys = ({ id }: SectionNode) => {
  const createSetKey = (slug: FormatSlug) => `${id}:${slug}`;
  return ALL_FORMATS.map(createSetKey);
};

describe("badge rules", () => {
  const empty = contextOf({});
  const busy = contextOf(
    { completedKeys: fullSectionKeys, totalXp: 900, streakDays: 7, challengesSolved: ["c1", "c2"] },
    { gameStars: 12, secrets: ["pintu"] }
  );

  it("counts thresholds on the snapshot and local signals", () => {
    const thresholdRules: BadgeRule[] = [
      { type: "completedCount", min: ALL_FORMATS.length },
      { type: "totalXp", min: 900 },
      { type: "challengesSolved", min: 2 },
      { type: "streak", min: 7 },
      { type: "gameStars", min: 12 },
    ];
    const expectThresholdRule = (rule: BadgeRule) => {
      expect(met(rule, busy)).toBe(true);
      expect(met(rule, empty)).toBe(false);
    };
    thresholdRules.forEach(expectThresholdRule);
  });

  it("checks secrets, single sections and formats", () => {
    expect(met({ type: "secret", flag: "pintu" }, busy)).toBe(true);
    expect(met({ type: "secret", flag: "lain" }, busy)).toBe(false);
    expect(met({ type: "sectionComplete", sectionId: firstSetSection.id }, busy)).toBe(true);
    expect(met({ type: "sectionFormats", sectionId: firstSetSection.id, min: 3 }, busy)).toBe(true);
    expect(met({ type: "formatsAll", formats: ["faq", "puisi"] }, busy)).toBe(true);
    expect(met({ type: "formatsAll", formats: ["faq"] }, empty)).toBe(false);
  });

  it("checks chapter levels through every published topic", () => {
    const setKeys = flatMap(PUBLISHED_SECTIONS["sfr.set"], createSectionKeys);
    const setMastered = contextOf({ completedKeys: setKeys });
    expect(met({ type: "chaptersLevel", chapters: ["sfr.set"], level: 3 }, setMastered)).toBe(true);
    expect(met({ type: "chaptersLevel", chapters: ["sfr.set"], level: 3 }, busy)).toBe(false);
    expect(met({ type: "chaptersLevel", chapters: [], level: 1 }, setMastered)).toBe(false);
  });

  it("combines rules with anyOf and allOf", () => {
    const streakRule: BadgeRule = { type: "streak", min: 7 };
    const xpRule: BadgeRule = { type: "totalXp", min: 10_000 };
    expect(met({ type: "anyOf", rules: [streakRule, xpRule] }, busy)).toBe(true);
    expect(met({ type: "allOf", rules: [streakRule, xpRule] }, busy)).toBe(false);
  });

  it("never unlocks on a rule type it does not know", () => {
    const unknownRule = { type: "fromTheFuture" } as unknown as BadgeRule;
    expect(met(unknownRule, busy)).toBe(false);
  });
});
