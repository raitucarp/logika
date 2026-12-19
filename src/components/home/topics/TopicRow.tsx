"use client";

import React, { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { match } from "ts-pattern";
import { PiCaretLeftBold, PiCaretRightBold } from "react-icons/pi";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import pagesCopy from "@/data/copy/pages.json";
import { TopicCard } from "./TopicCard";
import { topicRows as s } from "./TopicRows.styles";
import type { TopicCardData, TopicScope } from "./topicData";
import type { TopicLayout } from "./useTopicLayout";

const { rowCount, rowSeeAll, rowPrev, rowNext } = pagesCopy.home.topics;
/** How much of the visible track one arrow press slides. */
const PAGE_SHARE = 0.85;
/** Pixels of slack before an end counts as reached, so rounding never leaves an arrow lit. */
const EDGE_SLACK = 4;
const BOTH_ENDS_REACHED = { isAtStart: true, isAtEnd: true };

type SlideDirection = -1 | 1;
const SLIDE_BACK = -1;
const SLIDE_ON = 1;

interface Props {
  readonly scope: TopicScope;
  readonly cards: TopicCardData[];
  readonly layout: TopicLayout;
  readonly onSeeAll: (key: string) => void;
}

/** Whether the track is scrolled to either end, kept current on scroll, resize and new content. */
function useTrackEnds(trackRef: RefObject<HTMLDivElement | null>, cardCount: number, layout: TopicLayout) {
  const [ends, setEnds] = useState(BOTH_ENDS_REACHED);
  const measure = useCallback(() => {
    const { current: track } = trackRef;
    if (!track) return;
    const { scrollLeft, clientWidth, scrollWidth } = track;
    setEnds({
      isAtStart: scrollLeft <= EDGE_SLACK,
      isAtEnd: scrollLeft + clientWidth >= scrollWidth - EDGE_SLACK,
    });
  }, [trackRef]);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, cardCount, layout]);
  return { ...ends, measure };
}

interface ArrowProps {
  readonly direction: SlideDirection;
  readonly isDisabled: boolean;
  readonly label: string;
  readonly slide: (direction: SlideDirection) => void;
}

function SlideArrow({ direction, isDisabled, label, slide }: ArrowProps) {
  const { side, Icon } = match(direction)
    .with(SLIDE_BACK, () => ({ side: "left" as const, Icon: PiCaretLeftBold }))
    .with(SLIDE_ON, () => ({ side: "right" as const, Icon: PiCaretRightBold }))
    .exhaustive();
  const handleSlide = () => slide(direction);
  return (
    <button type={BUTTON_TYPE} className={s.arrow({ side })} onClick={handleSlide} disabled={isDisabled} aria-label={label}>
      <Icon className={ICON_SIZES.lg} />
    </button>
  );
}

interface RowHeadProps {
  readonly scope: TopicScope;
  readonly cardCount: number;
  readonly onSeeAll: (key: string) => void;
}

/** The chapter's name and size, with a button that opens the whole chapter. */
function RowHead({ scope: { key, label, gate }, cardCount, onSeeAll }: RowHeadProps) {
  const metaLine = `${gate} · ${rowCount.replace("{n}", String(cardCount))}`;
  const handleSeeAll = () => onSeeAll(key);
  return (
    <div className={s.head()}>
      <div className={s.titleWrap()}>
        <h3 className={s.title()}>{label}</h3>
        <span className={s.meta()}>{metaLine}</span>
      </div>
      <button type={BUTTON_TYPE} className={s.seeAll()} onClick={handleSeeAll}>
        {rowSeeAll}
      </button>
    </div>
  );
}

/** One chapter's shelf: its name, a way to open the whole chapter, and its sections sliding sideways. */
export function TopicRow({ scope, cards, layout, onSeeAll }: Props) {
  const { label } = scope;
  const trackRef = useRef<HTMLDivElement>(null);
  const { isAtStart, isAtEnd, measure } = useTrackEnds(trackRef, cards.length, layout);

  const slide = (direction: SlideDirection) => {
    const { current: track } = trackRef;
    track?.scrollBy({ left: direction * track.clientWidth * PAGE_SHARE, behavior: "smooth" });
  };
  const previousLabel = rowPrev.replace("{name}", label);
  const nextLabel = rowNext.replace("{name}", label);
  const isTight = layout === "rapat";
  const cardItems = cards.map((card) => (
    <div key={card.id} className={s.item({ layout })}>
      <TopicCard card={card} layout={layout} />
    </div>
  ));

  return (
    <section className={s.row()} aria-label={label}>
      <RowHead scope={scope} cardCount={cards.length} onSeeAll={onSeeAll} />
      <div className={s.trackWrap()}>
        <SlideArrow direction={SLIDE_BACK} isDisabled={isAtStart} label={previousLabel} slide={slide} />
        <div ref={trackRef} onScroll={measure} className={s.track({ tight: isTight })}>
          {cardItems}
        </div>
        <SlideArrow direction={SLIDE_ON} isDisabled={isAtEnd} label={nextLabel} slide={slide} />
      </div>
    </section>
  );
}
