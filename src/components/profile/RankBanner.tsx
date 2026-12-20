"use client";

import React from "react";
import { GiCampfire, GiShieldEchoes } from "react-icons/gi";
import { AlmanacProgress } from "@/components/ui/primitives";
import { formatPointCount, getRankForXp, pointsBreakdown, readGameStarsBySlug } from "@/lib/gamification";
import type { GamificationSnapshot } from "@/store/atoms";
import { heading, surface } from "@/components/ui/recipes";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { rankBanner as rankBannerStyles } from "./RankBanner.styles";

type BreakdownKey = "formats" | "stars" | "challenges" | "reviews" | "bonuses";

const { rankBanner } = skilltreeCopy;
const BREAKDOWN_KEYS = ["formats", "challenges", "stars", "reviews", "bonuses"] as const;
const STATISTIC_TILE_CLASS_NAME = surface({ variant: "inset", radius: "2xl", padding: "sm", className: "text-center" });

const CLASS_NAMES = {
  root: surface({ ambient: true, padding: "lg", className: rankBannerStyles.layout() }),
  summary: "space-y-3 md:col-span-2",
  rankRow: "flex flex-wrap items-center gap-2",
  note: "text-xs text-ink-muted",
  pointsRow: "flex items-baseline gap-3",
  points: heading({ level: "display" }),
  progress: "max-w-lg space-y-1.5",
  tiles: "grid grid-cols-2 gap-3",
  streakIcon: rankBannerStyles.statisticIcon({ tone: "primary" }),
  freezeIcon: rankBannerStyles.statisticIcon({ tone: "secondary" }),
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
  const breakdownItems = BREAKDOWN_KEYS.map(renderBreakdownItem);
  return <p className={rankBannerStyles.breakdown()}>{breakdownItems}</p>;
}

interface StatisticTileProps {
  readonly icon: React.ReactNode;
  readonly value: number;
  readonly label: string;
}

const StatisticTile = ({ icon, value, label }: StatisticTileProps) => (
  <div className={STATISTIC_TILE_CLASS_NAME}>
    {icon}
    <div className={rankBannerStyles.statisticValue()}>{value}</div>
    <div className={rankBannerStyles.statisticLabel()}>{label}</div>
  </div>
);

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

type StreakTilesProps = Pick<GamificationSnapshot, "streakDays" | "streakFreezeAvailable">;

function StreakTiles({ streakDays, streakFreezeAvailable }: StreakTilesProps) {
  const streakIcon = <GiCampfire className={CLASS_NAMES.streakIcon} />;
  const freezeIcon = <GiShieldEchoes className={CLASS_NAMES.freezeIcon} />;
  return (
    <div className={CLASS_NAMES.tiles}>
      <StatisticTile icon={streakIcon} value={streakDays} label={rankBanner.streakLabel} />
      <StatisticTile icon={freezeIcon} value={streakFreezeAvailable} label={rankBanner.freezeLabel} />
    </div>
  );
}

export function RankBanner({ gamification }: PointsBreakdownProps) {
  const { totalXp, streakDays, streakFreezeAvailable } = gamification;
  const { current, next, progressPercent } = getRankForXp(totalXp);

  return (
    <div className={CLASS_NAMES.root}>
      <div className={CLASS_NAMES.summary}>
        <CurrentRank current={current} />
        <TotalPoints totalXp={totalXp} />
        <PointsBreakdown gamification={gamification} />
        <NextRankProgress next={next} progressPercent={progressPercent} />
      </div>
      <StreakTiles streakDays={streakDays} streakFreezeAvailable={streakFreezeAvailable} />
    </div>
  );
}
