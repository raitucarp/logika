import { flatMap, map, sum } from "lodash-es";
import { describe, expect, it } from "vitest";
import { FORMAT_SEQUENCE, OPENLOGIC_PARTS } from "@/data/catalog";
import { CURRICULUM_NODES, DEPENDENTS, PUBLISHED_SECTIONS } from "@/lib/curriculum/graph";
import { BADGE_DEFINITIONS, CHALLENGE_SECTION, pointsBreakdown, withNewBadges } from "@/lib/gamification";
import { chapterPotential, formatPoints, partPotential, roundPoints, sectionPotential } from "@/lib/gamification/points";
import { DEFAULT_GAMIFICATION } from "@/store/atoms";
import { fingerprint } from "./fingerprint";

const liveSections = flatMap(OPENLOGIC_PARTS, ({ chapters }) =>
  flatMap(chapters, ({ sections }) => sections.filter(({ status }) => status === "live"))
);
const allKeys = flatMap(liveSections, ({ id }) => FORMAT_SEQUENCE.map(({ slug }) => `${id}:${slug}`));
const challengeIds = Object.keys(CHALLENGE_SECTION);

describe("points", () => {
  it("never pays a format less than its base value", () => {
    liveSections.forEach(({ id }) =>
      FORMAT_SEQUENCE.forEach(({ slug, xp }) => expect(formatPoints(id, slug)).toBeGreaterThanOrEqual(roundPoints(xp)))
    );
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
    const chapterWorth = flatMap(OPENLOGIC_PARTS, ({ chapters }) => chapters.map(chapterPotential));
    const stageWorth = OPENLOGIC_PARTS.map(partPotential);
    expect({ total: sum(stageWorth), digest: fingerprint([topicWorth, chapterWorth, stageWorth]) }).toMatchSnapshot();
  });
});

describe("badges and the curriculum graph", () => {
  it("keeps every badge's rarity and scope unchanged", () => {
    const badgeSummary = BADGE_DEFINITIONS.map(({ id, rarity, scope, hidden }) => [id, rarity.id, scope, hidden]);
    expect(badgeSummary).toMatchSnapshot();
  });

  it("unlocks the same badges for the same progress", () => {
    const someProgress = { ...DEFAULT_GAMIFICATION, completedKeys: allKeys.slice(0, 40), totalXp: 900, streakDays: 3 };
    const fullProgress = { ...DEFAULT_GAMIFICATION, completedKeys: allKeys, challengesSolved: challengeIds, totalXp: 1e6 };
    const unlocked = [someProgress, fullProgress].map((snapshot) => map(withNewBadges(snapshot).newBadges, "id"));
    expect(unlocked).toMatchSnapshot();
  });

  it("keeps the chapter graph unchanged", () => {
    const publishedIds = CURRICULUM_NODES.map(({ id }) => map(PUBLISHED_SECTIONS[id], "id"));
    expect({ chapters: CURRICULUM_NODES.length, digest: fingerprint([publishedIds, DEPENDENTS]) }).toMatchSnapshot();
  });
});
