"use client";

import React from "react";
import {
  PiArrowsInLineHorizontalBold,
  PiArrowsOutLineHorizontalBold,
  PiGridNineBold,
  PiMagnifyingGlassBold,
  PiRectangleBold,
  PiXBold,
} from "react-icons/pi";
import pagesCopy from "@/data/copy/pages.json";
import { topicToolbar as s } from "./TopicToolbar.styles";
import { TOPIC_LAYOUTS, type TopicLayout } from "./useTopicLayout";

const copy = pagesCopy.home.topics;
const ICONS: Record<TopicLayout, React.ComponentType<{ className?: string }>> = {
  ringkas: PiArrowsInLineHorizontalBold,
  standar: PiRectangleBold,
  penuh: PiArrowsOutLineHorizontalBold,
  rapat: PiGridNineBold,
};

interface Props {
  readonly query: string;
  readonly onQuery: (query: string) => void;
  readonly layout: TopicLayout;
  readonly onLayout: (layout: TopicLayout) => void;
  readonly count: number;
}

const EMPTY_QUERY = "";

/** The clear button, shown only while there is something to clear. */
function ClearSearch({ query, onQuery }: Pick<Props, "query" | "onQuery">) {
  if (!query) return null;
  const handleClear = () => onQuery(EMPTY_QUERY);
  return (
    <button type="button" onClick={handleClear} aria-label={copy.searchClear} className={s.clear()}>
      <PiXBold className="h-3.5 w-3.5" />
    </button>
  );
}

interface LayoutOptionProps {
  readonly option: TopicLayout;
  readonly isChosen: boolean;
  readonly onLayout: (layout: TopicLayout) => void;
}

function LayoutOption({ option, isChosen, onLayout }: LayoutOptionProps) {
  const { [option]: LayoutIcon } = ICONS;
  const handleChoose = () => onLayout(option);
  return (
    <button type="button" role="radio" aria-checked={isChosen} onClick={handleChoose} className={s.layout({ on: isChosen })}>
      <LayoutIcon className="h-3.5 w-3.5" />
      {copy.layouts[option]}
    </button>
  );
}

/** Search across the shown topics, and (on laptops) how wide the shelf should run. */
export function TopicToolbar({ query, onQuery, layout, onLayout, count }: Props) {
  const handleQueryChange = ({ target: { value } }: React.ChangeEvent<HTMLInputElement>) => onQuery(value);
  const resultLine = copy.resultCount.replace("{n}", String(count));
  const layoutOptions = TOPIC_LAYOUTS.map((option) => (
    <LayoutOption key={option} option={option} isChosen={layout === option} onLayout={onLayout} />
  ));
  return (
    <div className={s.root()}>
      <label className={s.search()}>
        <PiMagnifyingGlassBold className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
        <span className="sr-only">{copy.searchLabel}</span>
        <input
          type="search"
          value={query}
          onChange={handleQueryChange}
          placeholder={copy.searchPlaceholder}
          className={s.input()}
        />
        <ClearSearch query={query} onQuery={onQuery} />
      </label>
      <span className={s.count()} aria-live="polite">
        {resultLine}
      </span>
      <div role="radiogroup" aria-label={copy.layoutLabel} className={s.layouts()}>
        {layoutOptions}
      </div>
    </div>
  );
}
