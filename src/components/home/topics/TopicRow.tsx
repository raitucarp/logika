"use client";

import React, { useId, useRef, useState, type RefObject } from "react";
import { PiCaretDownBold, PiCaretUpBold } from "react-icons/pi";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import pagesCopy from "@/data/copy/pages.json";
import { TopicCard } from "./TopicCard";
import { topics as topicsStyles } from "./TopicExplorer.styles";
import { topicRows as topicRowsStyles } from "./TopicRows.styles";
import type { TopicCardData, TopicScope } from "./topicData";
import type { TopicLayout } from "./useTopicLayout";
import { useGridColumns } from "./useGridColumns";
import { replace, map, take } from "lodash-es";

const { rowCount, rowSeeAll, rowMore, rowLess } = pagesCopy.home.topics;
/** On a phone the cards stack one per line, so a chapter first shows this many; wider grids show one full row. */
const PHONE_PREVIEW_COUNT = 3;
const SCROLL_TO_ROW = { behavior: "smooth", block: "start" } as const;
const COMPACT_ON_PHONES = true;

const previewCountOf = (columnCount: number) => (columnCount > 1 ? columnCount : PHONE_PREVIEW_COUNT);

interface Props {
  readonly scope: TopicScope;
  readonly cards: TopicCardData[];
  readonly layout: TopicLayout;
  readonly onSeeAll: (key: string) => void;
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

interface MoreButtonProps {
  readonly restCount: number;
  readonly isExpanded: boolean;
  readonly gridId: string;
  readonly onToggle: () => void;
}

/** Opens the rest of the chapter in place, or folds it back; absent when one row already holds every card. */
function MoreButton({ restCount, isExpanded, gridId, onToggle }: MoreButtonProps) {
  if (restCount <= 0) return null;
  const label = isExpanded ? rowLess : replace(rowMore, "{n}", String(restCount));
  const Icon = isExpanded ? PiCaretUpBold : PiCaretDownBold;
  return (
    <div className={topicRowsStyles.moreWrap()}>
      <button
        type={BUTTON_TYPE}
        className={topicRowsStyles.more()}
        onClick={onToggle}
        aria-expanded={isExpanded}
        aria-controls={gridId}
      >
        {label}
        <Icon className={ICON_SIZES.sm} />
      </button>
    </div>
  );
}

interface CardGridProps {
  readonly gridRef: RefObject<HTMLDivElement | null>;
  readonly gridId: string;
  readonly cards: TopicCardData[];
  readonly layout: TopicLayout;
}

/** The chapter's cards on the same grid as a single chapter's shelf, lying down as compact cards on phones. */
function CardGrid({ gridRef, gridId, cards, layout }: CardGridProps) {
  const gridClassName = topicsStyles.grid({ layout, className: topicRowsStyles.grid() });
  const renderCard = (card: TopicCardData) => (
    <TopicCard key={card.id} card={card} layout={layout} isCompact={COMPACT_ON_PHONES} />
  );
  const topicCards = map(cards, renderCard);
  return (
    <div ref={gridRef} id={gridId} className={gridClassName}>
      {topicCards}
    </div>
  );
}

interface RowSectionProps {
  readonly sectionRef: RefObject<HTMLElement | null>;
  readonly label: string;
  readonly children: React.ReactNode;
}

const RowSection = ({ sectionRef, label, children }: RowSectionProps) => (
  <section ref={sectionRef} className={topicRowsStyles.row()} aria-label={label}>
    {children}
  </section>
);

/** One chapter: its name, a way to open the whole chapter, its first row of sections, and the rest on request. */
export function TopicRow({ scope, cards, layout, onSeeAll }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const gridId = useId();
  const [isExpanded, setIsExpanded] = useState(false);
  const previewCount = previewCountOf(useGridColumns(gridRef, layout));
  const shownCards = isExpanded ? cards : take(cards, previewCount);

  const toggle = () => {
    const { current: section } = sectionRef;
    const isHeadAbove = isExpanded && section !== null && section.getBoundingClientRect().top < 0;
    if (isHeadAbove) section.scrollIntoView(SCROLL_TO_ROW);
    setIsExpanded(!isExpanded);
  };

  return (
    <RowSection sectionRef={sectionRef} label={scope.label}>
      <RowHead scope={scope} cardCount={cards.length} onSeeAll={onSeeAll} />
      <CardGrid gridRef={gridRef} gridId={gridId} cards={shownCards} layout={layout} />
      <MoreButton restCount={cards.length - previewCount} isExpanded={isExpanded} gridId={gridId} onToggle={toggle} />
    </RowSection>
  );
}
