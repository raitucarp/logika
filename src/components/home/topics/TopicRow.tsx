"use client";

import React, { useRef, type RefObject } from "react";
import { match } from "ts-pattern";
import { PiCaretLeftBold, PiCaretRightBold } from "react-icons/pi";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import pagesCopy from "@/data/copy/pages.json";
import { TopicCard } from "./TopicCard";
import { topicRows as topicRowsStyles } from "./TopicRows.styles";
import type { TopicCardData, TopicScope } from "./topicData";
import type { TopicLayout } from "./useTopicLayout";
import { useTrackEnds } from "./useTrackEnds";
import { replace, map } from "lodash-es";

const { rowCount, rowSeeAll, rowPrev: rowPrevious, rowNext } = pagesCopy.home.topics;
/** How much of the visible track one arrow press slides. */
const PAGE_SHARE = 0.85;

type SlideDirection = -1 | 1;
const SLIDE_BACK = -1;
const SLIDE_ON = 1;

interface Props {
  readonly scope: TopicScope;
  readonly cards: TopicCardData[];
  readonly layout: TopicLayout;
  readonly onSeeAll: (key: string) => void;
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
  const metaLine = `${gate} · ${replace(rowCount, "{n}", String(cardCount))}`;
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

interface CardItemProps {
  readonly card: TopicCardData;
  readonly layout: TopicLayout;
}

const CardItem = ({ card, layout }: CardItemProps) => (
  <div className={topicRowsStyles.item({ layout })}>
    <TopicCard card={card} layout={layout} />
  </div>
);

interface WrapperProps {
  readonly children: React.ReactNode;
}

interface CardTrackProps extends WrapperProps {
  readonly trackRef: RefObject<HTMLDivElement | null>;
  readonly onScroll: () => void;
  readonly isTight: boolean;
}

/** The sideways-scrolling strip of cards. */
const CardTrack = ({ trackRef, onScroll, isTight, children }: CardTrackProps) => (
  <div ref={trackRef} onScroll={onScroll} className={topicRowsStyles.track({ tight: isTight })}>
    {children}
  </div>
);

const TrackWrap = ({ children }: WrapperProps) => <div className={topicRowsStyles.trackWrap()}>{children}</div>;

type RowSectionProps = WrapperProps & { readonly label: string };

const RowSection = ({ label, children }: RowSectionProps) => (
  <section className={topicRowsStyles.row()} aria-label={label}>
    {children}
  </section>
);

/** One chapter's shelf: its name, a way to open the whole chapter, and its sections sliding sideways. */
export function TopicRow({ scope, cards, layout, onSeeAll }: Props) {
  const { label } = scope;
  const trackRef = useRef<HTMLDivElement>(null);
  const { isAtStart, isAtEnd, measure } = useTrackEnds(trackRef, cards.length, layout);

  const slide = (direction: SlideDirection) => {
    const { current: track } = trackRef;
    track?.scrollBy({ left: direction * track.clientWidth * PAGE_SHARE, behavior: "smooth" });
  };
  const previousLabel = replace(rowPrevious, "{name}", label);
  const nextLabel = replace(rowNext, "{name}", label);
  const isTight = layout === "rapat";
  const renderCardItem = (card: TopicCardData) => <CardItem key={card.id} card={card} layout={layout} />;
  const cardItems = map(cards, renderCardItem);

  return (
    <RowSection label={label}>
      <RowHead scope={scope} cardCount={cards.length} onSeeAll={onSeeAll} />
      <TrackWrap>
        <SlideArrow direction={SLIDE_BACK} isDisabled={isAtStart} label={previousLabel} slide={slide} />
        <CardTrack trackRef={trackRef} onScroll={measure} isTight={isTight}>
          {cardItems}
        </CardTrack>
        <SlideArrow direction={SLIDE_ON} isDisabled={isAtEnd} label={nextLabel} slide={slide} />
      </TrackWrap>
    </RowSection>
  );
}
