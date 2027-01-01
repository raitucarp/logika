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
import { TopicImage } from "@/components/preview/TopicImage";
import { PreviewBadge } from "@/components/preview/PreviewMarks";

const { topicCardCta: topicCardAction, pointsPrefix, pointsUnit } = pagesCopy.home;
const cardClassNameOf = (compact: boolean) =>
  surface({ interactive: true, clip: true, className: topicCardStyles.root({ compact }) });
const COVER_CLASS_NAME = coverImage({ height: "fill" });
const TAG_PILL_CLASS_NAME = pill({ tone: "onImageMuted" });
/** Every topic card shows it, so it is a CSS mask rather than a repeated inline path. */
const POINTS_ICON = "sparkles";

interface TextbookTermProps {
  readonly term?: string;
  readonly compact: boolean;
}

/** The textbook's own name for the topic, when it differs from the everyday title. */
function TextbookTerm({ term, compact }: TextbookTermProps) {
  if (!term) return null;
  return <p className={topicCardStyles.term({ compact })}>{term}</p>;
}

interface CompactTagProps {
  readonly tag: string;
  readonly compact: boolean;
}

/** On a phone the compact card's picture is too narrow for its tag, so the tag sits above the title instead. */
function CompactTag({ tag, compact }: CompactTagProps) {
  if (!compact) return null;
  return <p className={topicCardStyles.kicker()}>{tag}</p>;
}

interface TopicCardProps {
  readonly card: TopicCardData;
  readonly layout: TopicLayout;
  /** Lie down as a small picture beside the words on phones, for the "every chapter" rows. */
  readonly isCompact?: boolean;
}

type CardPartProps = Required<TopicCardProps>;

const TopicMedia = ({ card: { image, title, tag }, layout, isCompact: compact }: CardPartProps) => (
  <div className={topicCardStyles.media({ layout, compact })}>
    <TopicImage source={image} fallbackAlt={title} loading={LAZY_LOADING} className={COVER_CLASS_NAME} />
    <div className={imageScrim()} />
    <span className={joinClassNames(TAG_PILL_CLASS_NAME, topicCardStyles.tag({ compact }))}>{tag}</span>
  </div>
);

const TopicWords = ({ card: { title, term, summary, tag, isPreview }, layout, isCompact: compact }: CardPartProps) => (
  <div>
    <CompactTag tag={tag} compact={compact} />
    <PreviewBadge isPreview={isPreview} />
    <h3 className={topicCardStyles.title({ layout, compact })}>{title}</h3>
    <TextbookTerm term={term} compact={compact} />
    <p className={topicCardStyles.summary({ layout, compact })}>{summary}</p>
  </div>
);

type TopicFooterProps = Pick<TopicCardData, "points"> & { readonly compact: boolean };

/** The way in, beside the points the topic can give. */
function TopicFooter({ points, compact }: TopicFooterProps) {
  const pointsLine = `${pointsPrefix} ${formatPointCount(points)} ${pointsUnit}`;
  return (
    <div className={topicCardStyles.footer({ compact })}>
      <span className={topicCardStyles.callToAction({ compact })}>
        {topicCardAction} <PiArrowRightBold className={ICON_SIZES.sm} />
      </span>
      <span className={topicCardStyles.points({ className: GAMIFIED })}>
        <MaskIcon name={POINTS_ICON} className={ICON_SIZES.sm} />
        {pointsLine}
      </span>
    </div>
  );
}

type CardBodyProps = Pick<TopicCardProps, "layout"> & { readonly compact: boolean; readonly children: React.ReactNode };

const CardBody = ({ layout, compact, children }: CardBodyProps) => (
  <div className={topicCardStyles.body({ layout, compact })}>{children}</div>
);

/** A topic's card: everyday title, the textbook's term beneath it, and a clear way in. */
export const TopicCard = ({ card, layout, isCompact = false }: TopicCardProps) => (
  <AppLink href={card.href} className={cardClassNameOf(isCompact)}>
    <TopicMedia card={card} layout={layout} isCompact={isCompact} />
    <CardBody layout={layout} compact={isCompact}>
      <TopicWords card={card} layout={layout} isCompact={isCompact} />
      <TopicFooter points={card.points} compact={isCompact} />
    </CardBody>
  </AppLink>
);
