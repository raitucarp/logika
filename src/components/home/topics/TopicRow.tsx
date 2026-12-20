"use client";

import React, { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { match } from "ts-pattern";
import { PiCaretLeftBold, PiCaretRightBold } from "react-icons/pi";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import pagesCopy from "@/data/copy/pages.json";
import { TopicCard } from "./TopicCard";
import { topicRows as topicRowsStyles } from "./TopicRows.styles";
import type { TopicCardData, TopicScope } from "./topicData";
import type { TopicLayout } from "./useTopicLayout";

const { rowCount, rowSeeAll, rowPrev: rowPrevious, rowNext } = pagesCopy.home.topics;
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
  const watchTrackResize = () => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  };

  useEffect(watchTrackResize, [measure, cardCount, layout]);
  return { ...ends, measure };
}

interface ArrowProps {
  readonly direction: SlideDirection;
  readonly isDisabled: boolean;
  readonly label: string;
  readonly slide: (direction: SlideDirection) => void;
}

const whenSlideBack = () => ({ side: "left" as const, Icon: PiCaretLeftBold });
const whenSlideOn = () => ({ side: "right" as const, Icon: PiCaretRightBold });

function SlideArrow({ direction, isDisabled, label, slide }: ArrowProps) {
  const { side, Icon } = match(direction).with(SLIDE_BACK, whenSlideBack).with(SLIDE_ON, whenSlideOn).exhaustive();
  const handleSlide = () => slide(direction);
  return (
    <button
      type={BUTTON_TYPE}
      className={topicRowsStyles.arrow({ side })}
      onClick={handleSlide}
      disabled={isDisabled}
      aria-label={label}
    >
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
    <div className={topicRowsStyles.head()}>
      <div className={topicRowsStyles.titleWrap()}>
        <h3 className={topicRowsStyles.title()}>{label}</h3>
        <span className={topicRowsStyles.meta()}>{metaLine}</span>
      </div>
      <button type={BUTTON_TYPE} className={topicRowsStyles.seeAll()} onClick={handleSeeAll}>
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
  const previousLabel = rowPrevious.replace("{name}", label);
  const nextLabel = rowNext.replace("{name}", label);
  const isTight = layout === "rapat";
  const renderCardItem = (card: TopicCardData) => (
    <div key={card.id} className={topicRowsStyles.item({ layout })}>
      <TopicCard card={card} layout={layout} />
    </div>
  );
  const cardItems = cards.map(renderCardItem);

  return (
    <section className={topicRowsStyles.row()} aria-label={label}>
      <RowHead scope={scope} cardCount={cards.length} onSeeAll={onSeeAll} />
      <div className={topicRowsStyles.trackWrap()}>
        <SlideArrow direction={SLIDE_BACK} isDisabled={isAtStart} label={previousLabel} slide={slide} />
        <div ref={trackRef} onScroll={measure} className={topicRowsStyles.track({ tight: isTight })}>
          {cardItems}
        </div>
        <SlideArrow direction={SLIDE_ON} isDisabled={isAtEnd} label={nextLabel} slide={slide} />
      </div>
    </section>
  );
}
