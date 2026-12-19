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

export function RankBanner({ gamification }: { readonly gamification: GamificationSnapshot }) {
  const { totalXp, streakDays, streakFreezeAvailable } = gamification;
  const { current: currentRank, next: nextRank, progressPct } = getRankForXp(totalXp);
  const rankLine = `${rankBanner.rankPrefix} ${currentRank.emblem} · ${currentRank.title}`;
  const nextLine = `${rankBanner.nextPrefix} ${nextRank ? nextRank.title : rankBanner.maxRankTitle}`;
  const progressLine = `${progressPct}%`;
  const totalPoints = formatPointCount(totalXp);
  const bannerClassName = surface({ ambient: true, padding: "lg", className: s.layout() });
  const streakIcon = <GiCampfire className={s.statIcon({ tone: "primary" })} />;
  const freezeIcon = <GiShieldEchoes className={s.statIcon({ tone: "secondary" })} />;

  return (
    <div className={bannerClassName}>
      <div className="space-y-3 md:col-span-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className={s.rank()}>{rankLine}</span>
          <span className="text-xs text-ink-muted">{rankBanner.autoSavedNote}</span>
        </div>

        <div className="flex items-baseline gap-3">
          <span className={heading({ level: "display" })}>{totalPoints}</span>
          <span className={s.pointsLabel()}>{rankBanner.totalPointsLabel}</span>
        </div>
        <PointsBreakdown gamification={gamification} />

        <div className="max-w-lg space-y-1.5">
          <div className={s.progressRow()}>
            <span>{nextLine}</span>
            <span>{progressLine}</span>
          </div>
          <AlmanacProgress value={progressPct} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatTile icon={streakIcon} value={streakDays} label={rankBanner.streakLabel} />
        <StatTile icon={freezeIcon} value={streakFreezeAvailable} label={rankBanner.freezeLabel} />
      </div>
    </div>
  );
}
