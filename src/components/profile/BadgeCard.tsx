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

export const badgeState = ({ scope: { attainable: isAttainable } }: BadgeDefinition, isEarned: boolean): BadgeState =>
  match({ isEarned, isAttainable })
    .with({ isEarned: true }, (): BadgeState => "earned")
    .with({ isAttainable: true }, (): BadgeState => "open")
    .otherwise((): BadgeState => "waiting");

const stateLabelOf = (state: BadgeState) =>
  match(state)
    .with("earned", () => [t.stateEarned, GiSparkles] as const)
    .with("open", () => [t.stateOpen, GiPadlock] as const)
    .with("waiting", () => [t.stateWaiting, GiSandsOfTime] as const)
    .exhaustive();

/** How many of the badge's pages are published, while it is still to be earned and has pages to count. */
function PublishedScope({ badge, isEarned }: { readonly badge: BadgeDefinition; readonly isEarned: boolean }) {
  const { published, total } = badge.scope;
  const isCounting = !isEarned && total > 0;
  if (!isCounting) return null;
  const scopeLine = `${published}/${total} ${t.publishedSuffix}`;
  return <div className={s.scope()}>{scopeLine}</div>;
}

interface BadgeCardProps {
  readonly badge: BadgeDefinition;
  readonly earned: boolean;
}

/** One badge: picture, rarity, whether it is earned, reachable now, or waiting for its content. */
export function BadgeCard({ badge, earned: isEarned }: BadgeCardProps) {
  const { image, fallbackImage, name, description, rarity, hidden: isHiddenBadge } = badge;
  const state = badgeState(badge, isEarned);
  const isVeiled = isHiddenBadge && !isEarned;
  const [stateLabel, StateIcon] = stateLabelOf(state);
  const imageAlt = isVeiled ? "" : `${t.imageAltPrefix} ${name}`;
  const shownName = isVeiled ? t.hiddenName : name;
  const shownDescription = isVeiled ? t.hiddenDescription : description;
  const imageClassName = s.image({ state, hidden: isVeiled });
  const nameClassName = heading({ level: "sm", className: "leading-snug" });
  const descriptionClassName = text({ size: "sm", className: "mt-1.5" });
  // A badge whose own picture is not drawn yet borrows its category's picture.
  const handleMissingImage = ({ currentTarget }: React.SyntheticEvent<HTMLImageElement>) => {
    const isShowingFallback = currentTarget.src.endsWith(fallbackImage);
    if (isShowingFallback) return;
    currentTarget.src = fallbackImage;
  };

  return (
    <div className={s.card({ state })}>
      <div className={s.media()}>
        <img src={image} alt={imageAlt} loading="lazy" onError={handleMissingImage} className={imageClassName} />
        <span className={s.rarity({ rarity: rarity.id })}>{rarity.name}</span>
        <span className={s.state({ state })}>
          <StateIcon className="h-3.5 w-3.5" /> {stateLabel}
        </span>
      </div>
      <div className={s.body()}>
        <div>
          <div className={nameClassName}>{shownName}</div>
          <p className={descriptionClassName}>{shownDescription}</p>
        </div>
        <PublishedScope badge={badge} isEarned={isEarned} />
      </div>
    </div>
  );
}
