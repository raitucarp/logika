"use client";

import React from "react";
import { GiCampfire, GiShieldEchoes } from "react-icons/gi";
import { AlmanacProgress } from "@/components/ui/primitives";
import { getRankForXp } from "@/lib/gamification";
import type { GamificationSnapshot } from "@/store/atoms";
import { heading, surface } from "@/components/ui/recipes";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { rankBanner as s } from "./RankBanner.styles";

export function RankBanner({ gamification }: { gamification: GamificationSnapshot }) {
  const rank = getRankForXp(gamification.totalXp);
  const { rankBanner } = skilltreeCopy;

  const statTile = surface({ variant: "inset", radius: "2xl", padding: "sm", className: "text-center" });

  return (
    <div className={surface({ ambient: true, padding: "lg", className: s.layout() })}>
      <div className="space-y-3 md:col-span-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className={s.rank()}>
            {rankBanner.rankPrefix} {rank.current.emblem} · {rank.current.title}
          </span>
          <span className="text-xs text-ink-muted">{rankBanner.autoSavedNote}</span>
        </div>

        <div className="flex items-baseline gap-3">
          <span className={heading({ level: "display" })}>{gamification.totalXp}</span>
          <span className={s.pointsLabel()}>{rankBanner.totalPointsLabel}</span>
        </div>

        <div className="max-w-lg space-y-1.5">
          <div className={s.progressRow()}>
            <span>{rankBanner.nextPrefix} {rank.next ? rank.next.title : rankBanner.maxRankTitle}</span>
            <span>{rank.progressPct}%</span>
          </div>
          <AlmanacProgress value={rank.progressPct} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className={statTile}>
          <GiCampfire className={s.statIcon({ tone: "primary" })} />
          <div className={s.statValue()}>{gamification.streakDays}</div>
          <div className={s.statLabel()}>{rankBanner.streakLabel}</div>
        </div>
        <div className={statTile}>
          <GiShieldEchoes className={s.statIcon({ tone: "secondary" })} />
          <div className={s.statValue()}>{gamification.streakFreezeAvailable}</div>
          <div className={s.statLabel()}>{rankBanner.freezeLabel}</div>
        </div>
      </div>
    </div>
  );
}
