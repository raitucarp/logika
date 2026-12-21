"use client";

import { map } from "lodash-es";
import React from "react";
import { AlmanacProgress } from "@/components/ui/primitives";
import { formatPointCount, getRankForXp, pointsBreakdown, readGameStarsBySlug } from "@/lib/gamification";
import type { GamificationSnapshot } from "@/store/atoms";
import { heading, surface } from "@/components/ui/recipes";
import skilltreeCopy from "@/data/copy/skilltree.json";
import type { OwnedCount } from "@/lib/skills/skill-tree";
import { rankBanner as rankBannerStyles } from "./RankBanner.styles";
import { StatisticTiles } from "./StatisticTiles";

type BreakdownKey = "formats" | "stars" | "challenges" | "reviews" | "bonuses";

const { rankBanner } = skilltreeCopy;
const BREAKDOWN_KEYS = ["formats", "challenges", "stars", "reviews", "bonuses"] as const;

const CLASS_NAMES = {
  root: surface({ ambient: true, padding: "lg", className: rankBannerStyles.layout() }),
  summary: "space-y-3 md:col-span-2",
  rankRow: "flex flex-wrap items-center gap-2",
  note: "text-xs text-ink-muted",
  pointsRow: "flex items-baseline gap-3",
  points: heading({ level: "display" }),
  progress: "max-w-lg space-y-1.5",
} as const;

interface PointsBreakdownProps {
  readonly gamification: GamificationSnapshot;
}

/** Where the points came from; nothing until progress has loaded in the browser. */
function PointsBreakdown({ gamification }: PointsBreakdownProps) {
  // Game stars live in local storage, so the split is only read once progress has loaded in the browser.
  if (!gamification.hydrated) return null;
  const breakdown = pointsBreakdown(gamification, readGameStarsBySlug());
  const renderBreakdownItem = (breakdownKey: BreakdownKey) => {
    const label = rankBanner.breakdown[breakdownKey];
    const shownPoints = formatPointCount(breakdown[breakdownKey]);
    return (
      <span key={label}>
        {label} <span className={rankBannerStyles.breakdownValue()}>{shownPoints}</span>
      </span>
    );
  };
  const breakdownItems = map(BREAKDOWN_KEYS, renderBreakdownItem);
  return <p className={rankBannerStyles.breakdown()}>{breakdownItems}</p>;
}

type RankProgress = ReturnType<typeof getRankForXp>;

const CurrentRank = ({ current: { emblem, title } }: Pick<RankProgress, "current">) => (
  <div className={CLASS_NAMES.rankRow}>
    <span className={rankBannerStyles.rank()}>{`${rankBanner.rankPrefix} ${emblem} · ${title}`}</span>
    <span className={CLASS_NAMES.note}>{rankBanner.autoSavedNote}</span>
  </div>
);

const TotalPoints = ({ totalXp }: Pick<GamificationSnapshot, "totalXp">) => (
  <div className={CLASS_NAMES.pointsRow}>
    <span className={CLASS_NAMES.points}>{formatPointCount(totalXp)}</span>
    <span className={rankBannerStyles.pointsLabel()}>{rankBanner.totalPointsLabel}</span>
  </div>
);

type NextRankProgressProps = Pick<RankProgress, "next" | "progressPercent">;

/** How far it is to the next rank, or that there is none left. */
function NextRankProgress({ next: nextRank, progressPercent }: NextRankProgressProps) {
  const nextLine = `${rankBanner.nextPrefix} ${nextRank ? nextRank.title : rankBanner.maxRankTitle}`;
  const progressLine = `${progressPercent}%`;
  return (
    <div className={CLASS_NAMES.progress}>
      <div className={rankBannerStyles.progressRow()}>
        <span>{nextLine}</span>
        <span>{progressLine}</span>
      </div>
      <AlmanacProgress value={progressPercent} />
    </div>
  );
}

interface FrameProps {
  readonly children: React.ReactNode;
}

const BannerFrame = ({ children }: FrameProps) => <div className={CLASS_NAMES.root}>{children}</div>;

/** Rank, points and the way to the next rank. */
const RankSummary = ({ children }: FrameProps) => <div className={CLASS_NAMES.summary}>{children}</div>;

type RankBannerProps = PointsBreakdownProps & { readonly ownedSkills: OwnedCount };

export function RankBanner({ gamification, ownedSkills }: RankBannerProps) {
  const { totalXp, streakDays, streakFreezeAvailable } = gamification;
  const { current, next, progressPercent } = getRankForXp(totalXp);

  return (
    <BannerFrame>
      <RankSummary>
        <CurrentRank current={current} />
        <TotalPoints totalXp={totalXp} />
        <PointsBreakdown gamification={gamification} />
        <NextRankProgress next={next} progressPercent={progressPercent} />
      </RankSummary>
      <StatisticTiles streakDays={streakDays} streakFreezeAvailable={streakFreezeAvailable} ownedSkills={ownedSkills} />
    </BannerFrame>
  );
}
