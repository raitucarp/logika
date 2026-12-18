import React from "react";
import { GiSparkles } from "react-icons/gi";
import { PiArrowRightBold } from "react-icons/pi";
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

/** A topic's card: everyday title, the textbook's term beneath it, and a clear way in. */
export function TopicCard({ card: { href, image, title, tag, term, summary, points }, layout }: TopicCardProps) {
  const pointsLine = `${pointsPrefix} ${formatPointCount(points)} ${pointsUnit}`;
  return (
    <AppLink href={href} className={CARD_CLASS_NAME}>
      <div className={s.media({ layout })}>
        <img src={image} alt={title} loading="lazy" className={COVER_CLASS_NAME} />
        <div className={imageScrim()} />
        <span className={TAG_CLASS_NAME}>{tag}</span>
      </div>
      <div className={s.body({ layout })}>
        <div>
          <h3 className={s.title({ layout })}>{title}</h3>
          <TextbookTerm term={term} />
          <p className={s.summary({ layout })}>{summary}</p>
        </div>
        <div className={s.footer()}>
          <span className={s.cta()}>
            {topicCardCta} <PiArrowRightBold className="h-3.5 w-3.5" />
          </span>
          <span className={s.points()}>
            <GiSparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {pointsLine}
          </span>
        </div>
      </div>
    </AppLink>
  );
}
