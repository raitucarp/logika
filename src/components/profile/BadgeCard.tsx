"use client";

import React from "react";
import { GiPadlock, GiSandsOfTime, GiSparkles } from "react-icons/gi";
import { match } from "ts-pattern";
import { heading, text } from "@/components/ui/recipes";
import type { BadgeDefinition } from "@/lib/gamification";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { badgesGallery as s } from "./BadgesGallery.styles";

const { badges: t } = skilltreeCopy;

export type BadgeState = "earned" | "open" | "waiting";

export const badgeState = (badge: BadgeDefinition, earned: boolean): BadgeState =>
  earned ? "earned" : badge.scope.attainable ? "open" : "waiting";

/** One badge: picture, rarity, whether it is earned, reachable now, or waiting for its content. */
export function BadgeCard({ badge, earned }: { badge: BadgeDefinition; earned: boolean }) {
  const state = badgeState(badge, earned);
  const veiled = badge.hidden && !earned;
  const [label, Icon] = match(state)
    .with("earned", () => [t.stateEarned, GiSparkles] as const)
    .with("open", () => [t.stateOpen, GiPadlock] as const)
    .with("waiting", () => [t.stateWaiting, GiSandsOfTime] as const)
    .exhaustive();

  return (
    <div className={s.card({ state })}>
      <div className={s.media()}>
        <img
          src={badge.image}
          alt={veiled ? "" : `${t.imageAltPrefix} ${badge.name}`}
          loading="lazy"
          onError={(e) => {
            // A badge whose own picture is not drawn yet borrows its category's picture.
            if (e.currentTarget.src.endsWith(badge.fallbackImage)) return;
            e.currentTarget.src = badge.fallbackImage;
          }}
          className={s.image({ state, hidden: veiled })}
        />
        <span className={s.rarity({ rarity: badge.rarity.id })}>{badge.rarity.name}</span>
        <span className={s.state({ state })}>
          <Icon className="h-3.5 w-3.5" /> {label}
        </span>
      </div>
      <div className={s.body()}>
        <div>
          <div className={heading({ level: "sm", className: "leading-snug" })}>{veiled ? t.hiddenName : badge.name}</div>
          <p className={text({ size: "sm", className: "mt-1.5" })}>{veiled ? t.hiddenDescription : badge.description}</p>
        </div>
        {!earned && badge.scope.total > 0 && (
          <div className={s.scope()}>
            {badge.scope.published}/{badge.scope.total} {t.publishedSuffix}
          </div>
        )}
      </div>
    </div>
  );
}
