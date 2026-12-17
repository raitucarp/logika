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

const { home } = pagesCopy;

/** A topic's card: everyday title, the textbook's term beneath it, and a clear way in. */
export function TopicCard({ card, layout }: { card: TopicCardData; layout: TopicLayout }) {
  return (
    <AppLink href={card.href} className={surface({ interactive: true, clip: true, className: s.root() })}>
      <div className={s.media({ layout })}>
        <img src={card.image} alt={card.title} loading="lazy" className={coverImage({ height: "fill" })} />
        <div className={imageScrim()} />
        <span className={cn(pill({ tone: "onImageMuted" }), s.tag())}>{card.tag}</span>
      </div>
      <div className={s.body({ layout })}>
        <div>
          <h3 className={s.title({ layout })}>{card.title}</h3>
          {card.term && <p className={s.term()}>{card.term}</p>}
          <p className={s.summary({ layout })}>{card.summary}</p>
        </div>
        <div className={s.footer()}>
          <span className={s.cta()}>
            {home.topicCardCta} <PiArrowRightBold className="h-3.5 w-3.5" />
          </span>
          <span className={s.points()}>
            <GiSparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {home.pointsPrefix} {formatPointCount(card.points)} {home.pointsUnit}
          </span>
        </div>
      </div>
    </AppLink>
  );
}
