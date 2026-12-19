"use client";

import React from "react";
import { GiCampfire, GiShieldEchoes } from "react-icons/gi";
import { AlmanacProgress } from "@/components/ui/primitives";
import { formatPointCount, getRankForXp, pointsBreakdown, readGameStarsBySlug } from "@/lib/gamification";
import type { GamificationSnapshot } from "@/store/atoms";
import { heading, surface } from "@/components/ui/recipes";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { rankBanner as s } from "./RankBanner.styles";

const { rankBanner } = skilltreeCopy;
const BREAKDOWN_KEYS = ["formats", "challenges", "stars", "bonuses"] as const;
const STAT_TILE_CLASS_NAME = surface({ variant: "inset", radius: "2xl", padding: "sm", className: "text-center" });

const CLASS_NAMES = {
  root: surface({ ambient: true, padding: "lg", className: s.layout() }),
  summary: "space-y-3 md:col-span-2",
  rankRow: "flex flex-wrap items-center gap-2",
  note: "text-xs text-ink-muted",
  pointsRow: "flex items-baseline gap-3",
  points: heading({ level: "display" }),
  progress: "max-w-lg space-y-1.5",
  tiles: "grid grid-cols-2 gap-3",
  streakIcon: s.statIcon({ tone: "primary" }),
  freezeIcon: s.statIcon({ tone: "secondary" }),
} as const;

/** Where the points came from; nothing until progress has loaded in the browser. */
function PointsBreakdown({ gamification }: { readonly gamification: GamificationSnapshot }) {
  // Game stars live in local storage, so the split is only read once progress has loaded in the browser.
  if (!gamification.hydrated) return null;
  const breakdown = pointsBreakdown(gamification, readGameStarsBySlug());
  const breakdownItems = BREAKDOWN_KEYS.map((breakdownKey) => {
    const label = rankBanner.breakdown[breakdownKey];
    const shownPoints = formatPointCount(breakdown[breakdownKey]);
    return (
      <span key={label}>
        {label} <span className={s.breakdownValue()}>{shownPoints}</span>
      </span>
    );
  });
  return <p className={s.breakdown()}>{breakdownItems}</p>;
}

interface StatTileProps {
  readonly icon: React.ReactNode;
  readonly value: number;
  readonly label: string;
}

const StatTile = ({ icon, value, label }: StatTileProps) => (
  <div className={STAT_TILE_CLASS_NAME}>
    {icon}
    <div className={s.statValue()}>{value}</div>
    <div className={s.statLabel()}>{label}</div>
  </div>
);

type RankProgress = ReturnType<typeof getRankForXp>;

const CurrentRank = ({ current: { emblem, title } }: Pick<RankProgress, "current">) => (
  <div className={CLASS_NAMES.rankRow}>
    <span className={s.rank()}>{`${rankBanner.rankPrefix} ${emblem} · ${title}`}</span>
    <span className={CLASS_NAMES.note}>{rankBanner.autoSavedNote}</span>
  </div>
);

const TotalPoints = ({ totalXp }: Pick<GamificationSnapshot, "totalXp">) => (
  <div className={CLASS_NAMES.pointsRow}>
    <span className={CLASS_NAMES.points}>{formatPointCount(totalXp)}</span>
    <span className={s.pointsLabel()}>{rankBanner.totalPointsLabel}</span>
  </div>
);

/** How far it is to the next rank, or that there is none left. */
function NextRankProgress({ next: nextRank, progressPct }: Pick<RankProgress, "next" | "progressPct">) {
  const nextLine = `${rankBanner.nextPrefix} ${nextRank ? nextRank.title : rankBanner.maxRankTitle}`;
  const progressLine = `${progressPct}%`;
  return (
    <div className={CLASS_NAMES.progress}>
      <div className={s.progressRow()}>
        <span>{nextLine}</span>
        <span>{progressLine}</span>
      </div>
      <AlmanacProgress value={progressPct} />
    </div>
  );
}

function StreakTiles({ streakDays, streakFreezeAvailable }: Pick<GamificationSnapshot, "streakDays" | "streakFreezeAvailable">) {
  const streakIcon = <GiCampfire className={CLASS_NAMES.streakIcon} />;
  const freezeIcon = <GiShieldEchoes className={CLASS_NAMES.freezeIcon} />;
  return (
    <div className={CLASS_NAMES.tiles}>
      <StatTile icon={streakIcon} value={streakDays} label={rankBanner.streakLabel} />
      <StatTile icon={freezeIcon} value={streakFreezeAvailable} label={rankBanner.freezeLabel} />
    </div>
  );
}

export function RankBanner({ gamification }: { readonly gamification: GamificationSnapshot }) {
  const { totalXp, streakDays, streakFreezeAvailable } = gamification;
  const { current, next, progressPct } = getRankForXp(totalXp);

  return (
    <div className={CLASS_NAMES.root}>
      <div className={CLASS_NAMES.summary}>
        <CurrentRank current={current} />
        <TotalPoints totalXp={totalXp} />
        <PointsBreakdown gamification={gamification} />
        <NextRankProgress next={next} progressPct={progressPct} />
      </div>
      <StreakTiles streakDays={streakDays} streakFreezeAvailable={streakFreezeAvailable} />
    </div>
  );
}
