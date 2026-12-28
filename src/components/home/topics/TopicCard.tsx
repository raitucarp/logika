import React from "react";
import { PiArrowRightBold } from "react-icons/pi";
import { GAMIFIED, ICON_SIZES, LAZY_LOADING } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { MaskIcon } from "@/components/ui/MaskIcon";
import { coverImage, imageScrim, pill, surface } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import { joinClassNames } from "@/lib/class-names";
import { topicCard as topicCardStyles } from "./TopicExplorer.styles";
import { formatPointCount } from "@/lib/gamification/points";
import type { TopicCardData } from "./topicData";
import type { TopicLayout } from "./useTopicLayout";
import { SiteImage } from "@/components/ui/SiteImage";

const { topicCardCta: topicCardAction, pointsPrefix, pointsUnit } = pagesCopy.home;
const CARD_CLASS_NAME = surface({ interactive: true, clip: true, className: topicCardStyles.root() });
const COVER_CLASS_NAME = coverImage({ height: "fill" });
const TAG_CLASS_NAME = joinClassNames(pill({ tone: "onImageMuted" }), topicCardStyles.tag());
/** Every topic card shows it, so it is a CSS mask rather than a repeated inline path. */
const POINTS_ICON = "sparkles";

interface TextbookTermProps {
  readonly term?: string;
}

/** The textbook's own name for the topic, when it differs from the everyday title. */
function TextbookTerm({ term }: TextbookTermProps) {
  if (!term) return null;
  return <p className={topicCardStyles.term()}>{term}</p>;
}

interface TopicCardProps {
  readonly card: TopicCardData;
  readonly layout: TopicLayout;
}

const TopicMedia = ({ card: { image, title, tag }, layout }: TopicCardProps) => (
  <div className={topicCardStyles.media({ layout })}>
    <SiteImage source={image} fallbackAlt={title} loading={LAZY_LOADING} className={COVER_CLASS_NAME} />
    <div className={imageScrim()} />
    <span className={TAG_CLASS_NAME}>{tag}</span>
  </div>
);

const TopicWords = ({ card: { title, term, summary }, layout }: TopicCardProps) => (
  <div>
    <h3 className={topicCardStyles.title({ layout })}>{title}</h3>
    <TextbookTerm term={term} />
    <p className={topicCardStyles.summary({ layout })}>{summary}</p>
  </div>
);

/** The way in, beside the points the topic can give. */
function TopicFooter({ points }: Pick<TopicCardData, "points">) {
  const pointsLine = `${pointsPrefix} ${formatPointCount(points)} ${pointsUnit}`;
  return (
    <div className={topicCardStyles.footer()}>
      <span className={topicCardStyles.callToAction()}>
        {topicCardAction} <PiArrowRightBold className={ICON_SIZES.sm} />
      </span>
      <span className={topicCardStyles.points({ className: GAMIFIED })}>
        <MaskIcon name={POINTS_ICON} className={ICON_SIZES.sm} />
        {pointsLine}
      </span>
    </div>
  );
}

type CardBodyProps = Pick<TopicCardProps, "layout"> & { readonly children: React.ReactNode };

const CardBody = ({ layout, children }: CardBodyProps) => (
  <div className={topicCardStyles.body({ layout })}>{children}</div>
);

/** A topic's card: everyday title, the textbook's term beneath it, and a clear way in. */
export const TopicCard = ({ card, layout }: TopicCardProps) => (
  <AppLink href={card.href} className={CARD_CLASS_NAME}>
    <TopicMedia card={card} layout={layout} />
    <CardBody layout={layout}>
      <TopicWords card={card} layout={layout} />
      <TopicFooter points={card.points} />
    </CardBody>
  </AppLink>
);
