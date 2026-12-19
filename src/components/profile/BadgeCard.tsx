"use client";

import React from "react";
import { GiPadlock, GiSandsOfTime, GiSparkles } from "react-icons/gi";
import { match } from "ts-pattern";
import { ICON_SIZES, LAZY_LOADING } from "@/components/ui/attributes";
import { heading, text } from "@/components/ui/recipes";
import type { BadgeDefinition } from "@/lib/gamification";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { badgesGallery as s } from "./BadgesGallery.styles";

const { badges: t } = skilltreeCopy;

const NAME_CLASS_NAME = heading({ level: "sm", className: "leading-snug" });
const DESCRIPTION_CLASS_NAME = text({ size: "sm", className: "mt-1.5" });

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

interface BadgeViewProps {
  readonly badge: BadgeDefinition;
  readonly isEarned: boolean;
  /** A hidden badge keeps its name and picture to itself until it is earned. */
  readonly isVeiled: boolean;
}

/** The badge's picture with its rarity and state on top. */
function BadgeMedia({ badge, isEarned, isVeiled }: BadgeViewProps) {
  const { image, fallbackImage, name, rarity } = badge;
  const state = badgeState(badge, isEarned);
  const [stateLabel, StateIcon] = stateLabelOf(state);
  const imageAlt = isVeiled ? "" : `${t.imageAltPrefix} ${name}`;
  const imageClassName = s.image({ state, hidden: isVeiled });
  // A badge whose own picture is not drawn yet borrows its category's picture.
  const handleMissingImage = ({ currentTarget }: React.SyntheticEvent<HTMLImageElement>) => {
    const isShowingFallback = currentTarget.src.endsWith(fallbackImage);
    if (isShowingFallback) return;
    currentTarget.src = fallbackImage;
  };
  return (
    <div className={s.media()}>
      <img src={image} alt={imageAlt} loading={LAZY_LOADING} onError={handleMissingImage} className={imageClassName} />
      <span className={s.rarity({ rarity: rarity.id })}>{rarity.name}</span>
      <span className={s.state({ state })}>
        <StateIcon className={ICON_SIZES.sm} /> {stateLabel}
      </span>
    </div>
  );
}

function BadgeBody({ badge, isEarned, isVeiled }: BadgeViewProps) {
  const shownName = isVeiled ? t.hiddenName : badge.name;
  const shownDescription = isVeiled ? t.hiddenDescription : badge.description;
  return (
    <div className={s.body()}>
      <div>
        <div className={NAME_CLASS_NAME}>{shownName}</div>
        <p className={DESCRIPTION_CLASS_NAME}>{shownDescription}</p>
      </div>
      <PublishedScope badge={badge} isEarned={isEarned} />
    </div>
  );
}

interface BadgeCardProps {
  readonly badge: BadgeDefinition;
  readonly earned: boolean;
}

/** One badge: picture, rarity, whether it is earned, reachable now, or waiting for its content. */
export function BadgeCard({ badge, earned: isEarned }: BadgeCardProps) {
  const state = badgeState(badge, isEarned);
  const isVeiled = badge.hidden && !isEarned;
  const viewProps = { badge, isEarned, isVeiled };
  return (
    <div className={s.card({ state })}>
      <BadgeMedia {...viewProps} />
      <BadgeBody {...viewProps} />
    </div>
  );
}
