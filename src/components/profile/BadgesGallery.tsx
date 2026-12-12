"use client";

import React from "react";
import { GiTrophyCup, GiSparkles, GiPadlock } from "react-icons/gi";
import { BADGE_DEFINITIONS } from "@/lib/gamification";

export function BadgesGallery({ unlockedBadges }: { unlockedBadges: string[] }) {
  return (
    <div className="paper-card rounded-3xl p-6 sm:p-8">
      <div className="flex items-center gap-2 mb-5">
        <GiTrophyCup className="h-5 w-5" style={{ color: "var(--accent-gold)" }} />
        <h2 className="font-display text-2xl font-bold">
          Lencana ({unlockedBadges.length}/{BADGE_DEFINITIONS.length})
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {BADGE_DEFINITIONS.map((b) => {
          const unlocked = unlockedBadges.includes(b.id);
          return (
            <div
              key={b.id}
              className="paper-card rounded-3xl overflow-hidden flex flex-col transition-all"
              style={{ borderColor: unlocked ? "var(--accent-gold)" : "var(--border-hairline)" }}
            >
              <div className="relative h-36 overflow-hidden">
                <img
                  src={`/images/badges/${b.id}.webp`}
                  alt={`Ilustrasi lencana ${b.name}`}
                  className={`h-full w-full object-cover art-adaptive ${unlocked ? "" : "grayscale-[45%] opacity-80"}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                <span
                  className="absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur-xs"
                  style={{
                    backgroundColor: unlocked ? "var(--accent-gold)" : "rgba(18, 16, 14, 0.72)",
                    color: unlocked ? "#1a1715" : "#f6f0e4",
                  }}
                >
                  {b.tier}
                </span>
                <span
                  className="absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-xs"
                  style={{
                    backgroundColor: unlocked ? "var(--accent-secondary)" : "rgba(18, 16, 14, 0.72)",
                    color: "#ffffff",
                  }}
                >
                  {unlocked ? <GiSparkles className="h-3.5 w-3.5" /> : <GiPadlock className="h-3.5 w-3.5" />}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="font-display font-bold text-base leading-snug">{b.name}</div>
                  <p className="text-xs mt-1.5 leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                    {b.description}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
