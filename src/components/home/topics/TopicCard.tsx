import React from "react";
import { GiSparkles } from "react-icons/gi";
import { PiArrowRightBold } from "react-icons/pi";
import { GAMIFIED, ICON_SIZES, IS_HIDDEN_FROM_READERS, LAZY_LOADING } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { coverImage, imageScrim, pill, surface } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import { cn } from "@/lib/utils";
import { topicCard as s } from "./TopicExplorer.styles";
import { formatPointCount } from "@/lib/gamification/points";
import type { TopicCardData } from "./topicData";
import type { TopicLayout } from "./useTopicLayout";

const { topicCardCta, pointsPrefix, pointsUnit } = pagesCopy.home;
const CARD_CLASS_NAME = surface({ interactive: true, clip: true, className: s.root() });
const COVER_CLASS_NAME = coverImage({ height: "fill" });
const TAG_CLASS_NAME = cn(pill({ tone: "onImageMuted" }), s.tag());

/** The textbook's own name for the topic, when it differs from the everyday title. */
function TextbookTerm({ term }: { readonly term?: string }) {
  if (!term) return null;
  return <p className={s.term()}>{term}</p>;
}

interface TopicCardProps {
  readonly card: TopicCardData;
  readonly layout: TopicLayout;
}

const TopicMedia = ({ card: { image, title, tag }, layout }: TopicCardProps) => (
  <div className={s.media({ layout })}>
    <img src={image} alt={title} loading={LAZY_LOADING} className={COVER_CLASS_NAME} />
    <div className={imageScrim()} />
    <span className={TAG_CLASS_NAME}>{tag}</span>
  </div>
);

const TopicWords = ({ card: { title, term, summary }, layout }: TopicCardProps) => (
  <div>
    <h3 className={s.title({ layout })}>{title}</h3>
    <TextbookTerm term={term} />
    <p className={s.summary({ layout })}>{summary}</p>
  </div>
);

/** The way in, beside the points the topic can give. */
function TopicFooter({ points }: Pick<TopicCardData, "points">) {
  const pointsLine = `${pointsPrefix} ${formatPointCount(points)} ${pointsUnit}`;
  return (
    <div className={s.footer()}>
      <span className={s.cta()}>
        {topicCardCta} <PiArrowRightBold className={ICON_SIZES.sm} />
      </span>
      <span className={s.points({ className: GAMIFIED })}>
        <GiSparkles className={ICON_SIZES.sm} aria-hidden={IS_HIDDEN_FROM_READERS} />
        {pointsLine}
      </span>
    </div>
  );
}

/** A topic's card: everyday title, the textbook's term beneath it, and a clear way in. */
export const TopicCard = ({ card, layout }: TopicCardProps) => (
  <AppLink href={card.href} className={CARD_CLASS_NAME}>
    <TopicMedia card={card} layout={layout} />
    <div className={s.body({ layout })}>
      <TopicWords card={card} layout={layout} />
      <TopicFooter points={card.points} />
    </div>
  </AppLink>
);
