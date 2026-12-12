"use client";

import React from "react";
import { GiCampfire, GiShieldEchoes } from "react-icons/gi";
import { AlmanacProgress } from "@/components/ui/primitives";
import { getRankForXp } from "@/lib/gamification";
import type { GamificationSnapshot } from "@/store/atoms";
import skilltreeCopy from "@/data/copy/skilltree.json";

export function RankBanner({ gamification }: { gamification: GamificationSnapshot }) {
  const rank = getRankForXp(gamification.totalXp);
  const { rankBanner } = skilltreeCopy;

  return (
    <div className="paper-card ambient-surface-gradient rounded-3xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
      <div className="md:col-span-2 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider"
            style={{ backgroundColor: "color-mix(in srgb, var(--accent-gold) 18%, transparent)", color: "var(--accent-gold)" }}
          >
            {rankBanner.rankPrefix} {rank.current.emblem} · {rank.current.title}
          </span>
          <span className="text-xs" style={{ color: "var(--ink-muted)" }}>
            {rankBanner.autoSavedNote}
          </span>
        </div>

        <div className="flex items-baseline gap-3">
          <span className="font-display text-4xl sm:text-5xl font-bold">{gamification.totalXp}</span>
          <span className="text-sm font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
            {rankBanner.totalPointsLabel}
          </span>
        </div>

        <div className="space-y-1.5 max-w-lg">
          <div className="flex justify-between text-xs" style={{ color: "var(--ink-secondary)" }}>
            <span>{rankBanner.nextPrefix} {rank.next ? rank.next.title : rankBanner.maxRankTitle}</span>
            <span>{rank.progressPct}%</span>
          </div>
          <AlmanacProgress value={rank.progressPct} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="paper-inset rounded-2xl p-4 text-center">
          <GiCampfire className="h-5 w-5 mx-auto mb-1" style={{ color: "var(--accent-primary)" }} />
          <div className="font-display text-2xl font-bold">{gamification.streakDays}</div>
          <div className="text-[11px]" style={{ color: "var(--ink-muted)" }}>{rankBanner.streakLabel}</div>
        </div>
        <div className="paper-inset rounded-2xl p-4 text-center">
          <GiShieldEchoes className="h-5 w-5 mx-auto mb-1" style={{ color: "var(--accent-secondary)" }} />
          <div className="font-display text-2xl font-bold">{gamification.streakFreezeAvailable}</div>
          <div className="text-[11px]" style={{ color: "var(--ink-muted)" }}>{rankBanner.freezeLabel}</div>
        </div>
      </div>
    </div>
  );
}
