import { last, sumBy } from "lodash-es";
import { describe, expect, it } from "vitest";
import { OPENLOGIC_PARTS } from "@/data/catalog";
import { RANK_TIERS, getRankForXp, partPotential } from "@/lib/gamification";
import type { RankTier } from "@/lib/gamification/tiers";

const [firstTier, secondTier] = RANK_TIERS;
const highestTier = last(RANK_TIERS)!;

const createThreshold = ({ minXp }: RankTier) => minXp;
const compareThresholds = (first: number, second: number) => first - second;

describe("rank tiers", () => {
  it("climb in level and threshold order", () => {
    const thresholds = RANK_TIERS.map(createThreshold);
    const sortedThresholds = [...thresholds].sort(compareThresholds);
    expect(thresholds).toEqual(sortedThresholds);
    expect(firstTier.minXp).toBe(0);
  });

  it("places a new learner on the first tier with no progress", () => {
    expect(getRankForXp(0)).toEqual({ current: firstTier, next: secondTier, progressPercent: 0 });
  });

  it("reports the share of the way to the next tier", () => {
    const halfway = (firstTier.minXp + secondTier.minXp) / 2;
    const { current, progressPercent } = getRankForXp(halfway);
    expect(current).toBe(firstTier);
    expect(progressPercent).toBe(50);
  });

  it("moves up exactly at a threshold", () => {
    expect(getRankForXp(secondTier.minXp).current).toBe(secondTier);
    expect(getRankForXp(secondTier.minXp - 1).current).toBe(firstTier);
  });

  it("keeps the highest tier full with nothing next", () => {
    const beyondTop = highestTier.minXp * 10;
    expect(getRankForXp(beyondTop)).toEqual({ current: highestTier, next: null, progressPercent: 100 });
  });

  it("keeps the highest tier within reach of the published topics", () => {
    const reachablePoints = sumBy(OPENLOGIC_PARTS, partPotential);
    expect(highestTier.minXp).toBeLessThanOrEqual(reachablePoints);
  });

  it("never drops below the first tier", () => {
    expect(getRankForXp(-5).current).toBe(firstTier);
  });
});
