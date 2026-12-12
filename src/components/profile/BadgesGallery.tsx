"use client";

import React from "react";
import { GiTrophyCup, GiSparkles, GiPadlock } from "react-icons/gi";
import { BADGE_DEFINITIONS } from "@/lib/gamification";
import { heading, surface, text } from "@/components/ui/recipes";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { badgesGallery as s } from "./BadgesGallery.styles";

export function BadgesGallery({ unlockedBadges }: { unlockedBadges: string[] }) {
  return (
    <div className={surface({ padding: "lg" })}>
      <div className={s.header()}>
        <GiTrophyCup className="h-5 w-5 text-gold" />
        <h2 className="font-display text-2xl font-bold">
          {skilltreeCopy.badges.heading} ({unlockedBadges.length}/{BADGE_DEFINITIONS.length})
        </h2>
      </div>

      <div className={s.grid()}>
        {BADGE_DEFINITIONS.map((b) => {
          const unlocked = unlockedBadges.includes(b.id);
          return (
            <div key={b.id} className={s.card({ unlocked })}>
              <div className={s.media()}>
                <img
                  src={`/images/badges/${b.id}.webp`}
                  alt={`${skilltreeCopy.badges.imageAltPrefix} ${b.name}`}
                  className={s.image({ unlocked })}
                />
                <span className={s.tier({ unlocked })}>{b.tier}</span>
                <span className={s.state({ unlocked })}>
                  {unlocked ? <GiSparkles className="h-3.5 w-3.5" /> : <GiPadlock className="h-3.5 w-3.5" />}
                </span>
              </div>

              <div className={s.body()}>
                <div>
                  <div className={heading({ level: "sm", className: "leading-snug" })}>{b.name}</div>
                  <p className={text({ size: "sm", className: "mt-1.5" })}>{b.description}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
