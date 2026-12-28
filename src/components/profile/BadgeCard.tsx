"use client";

import React from "react";
import { GiPadlock, GiSandsOfTime, GiSparkles } from "react-icons/gi";
import { match } from "ts-pattern";
import { ICON_SIZES, LAZY_LOADING } from "@/components/ui/attributes";
import { heading, text } from "@/components/ui/recipes";
import type { BadgeDefinition } from "@/lib/gamification";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { badgesGallery as badgesGalleryStyles } from "./BadgesGallery.styles";
import { constant, endsWith } from "lodash-es";

const { badges: copy } = skilltreeCopy;

const NAME_CLASS_NAME = heading({ level: "sm", className: "leading-snug" });
const DESCRIPTION_CLASS_NAME = text({ size: "sm", className: "mt-1.5" });

export type BadgeState = "earned" | "open" | "waiting";

export const badgeState = ({ scope: { attainable: isAttainable } }: BadgeDefinition, isEarned: boolean): BadgeState =>
  match({ isEarned, isAttainable })
    .with({ isEarned: true }, constant("earned" as const))
    .with({ isAttainable: true }, constant("open" as const))
    .otherwise(constant("waiting" as const));

const whenEarned = () => [copy.stateEarned, GiSparkles] as const;
const whenOpen = () => [copy.stateOpen, GiPadlock] as const;
const whenWaiting = () => [copy.stateWaiting, GiSandsOfTime] as const;

const stateLabelOf = (state: BadgeState) =>
  match(state).with("earned", whenEarned).with("open", whenOpen).with("waiting", whenWaiting).exhaustive();

interface PublishedScopeProps {
  readonly badge: BadgeDefinition;
  readonly isEarned: boolean;
}

/** How many of the badge's pages are published, while it is still to be earned and has pages to count. */
function PublishedScope({ badge, isEarned }: PublishedScopeProps) {
  const { published, total } = badge.scope;
  const isCounting = !isEarned && total > 0;
  if (!isCounting) return null;
  const scopeLine = `${published}/${total} ${copy.publishedSuffix}`;
  return <div className={badgesGalleryStyles.scope()}>{scopeLine}</div>;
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
  const imageAlt = isVeiled ? copy.veiledImageAlt : `${copy.imageAltPrefix} ${name}`;
  const imageClassName = badgesGalleryStyles.image({ state, hidden: isVeiled });
  // A badge whose own picture is not drawn yet borrows its category's picture.
  const handleMissingImage = ({ currentTarget }: React.SyntheticEvent<HTMLImageElement>) => {
    const isShowingFallback = endsWith(currentTarget.src, fallbackImage);
    if (isShowingFallback) return;
    currentTarget.setAttribute("src", fallbackImage);
  };
  return (
    <div className={badgesGalleryStyles.media()}>
      <img
        src={image}
        alt={imageAlt}
        title={imageAlt}
        loading={LAZY_LOADING}
        onError={handleMissingImage}
        className={imageClassName}
      />
      <span className={badgesGalleryStyles.rarity({ rarity: rarity.id })}>{rarity.name}</span>
      <span className={badgesGalleryStyles.state({ state })}>
        <StateIcon className={ICON_SIZES.sm} /> {stateLabel}
      </span>
    </div>
  );
}

function BadgeBody({ badge, isEarned, isVeiled }: BadgeViewProps) {
  const shownName = isVeiled ? copy.hiddenName : badge.name;
  const shownDescription = isVeiled ? copy.hiddenDescription : badge.description;
  return (
    <div className={badgesGalleryStyles.body()}>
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

interface CardFrameProps {
  readonly className: string;
  readonly children: React.ReactNode;
}

/** The card's paper, tinted by the badge's state. */
const CardFrame = ({ className, children }: CardFrameProps) => <div className={className}>{children}</div>;

/** One badge: picture, rarity, whether it is earned, reachable now, or waiting for its content. */
export function BadgeCard({ badge, earned: isEarned }: BadgeCardProps) {
  const state = badgeState(badge, isEarned);
  const isVeiled = badge.hidden && !isEarned;
  const viewProps = { badge, isEarned, isVeiled };
  const cardClassName = badgesGalleryStyles.card({ state });
  return (
    <CardFrame className={cardClassName}>
      <BadgeMedia {...viewProps} />
      <BadgeBody {...viewProps} />
    </CardFrame>
  );
}
