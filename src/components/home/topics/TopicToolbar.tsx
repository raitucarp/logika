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
import {
  BUTTON_TYPE,
  ICON_SIZES,
  IS_HIDDEN_FROM_READERS,
  POLITE_UPDATES,
  READERS_ONLY,
} from "@/components/ui/attributes";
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
const SEARCH_INPUT_TYPE = "search";
const SEARCH_ICON_CLASS_NAME = "h-4 w-4 shrink-0 text-ink-muted";
const LAYOUT_GROUP_ROLE = "radiogroup";
const LAYOUT_OPTION_ROLE = "radio";

/** The clear button, shown only while there is something to clear. */
function ClearSearch({ query, onQuery }: Pick<Props, "query" | "onQuery">) {
  if (!query) return null;
  const handleClear = () => onQuery(EMPTY_QUERY);
  return (
    <button type={BUTTON_TYPE} onClick={handleClear} aria-label={copy.searchClear} className={s.clear()}>
      <PiXBold className={ICON_SIZES.sm} />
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
    <button
      type={BUTTON_TYPE}
      role={LAYOUT_OPTION_ROLE}
      aria-checked={isChosen}
      onClick={handleChoose}
      className={s.layout({ on: isChosen })}
    >
      <LayoutIcon className={ICON_SIZES.sm} />
      {copy.layouts[option]}
    </button>
  );
}

function SearchField({ query, onQuery }: Pick<Props, "query" | "onQuery">) {
  const handleQueryChange = ({ target: { value } }: React.ChangeEvent<HTMLInputElement>) => onQuery(value);
  return (
    <label className={s.search()}>
      <PiMagnifyingGlassBold className={SEARCH_ICON_CLASS_NAME} aria-hidden={IS_HIDDEN_FROM_READERS} />
      <span className={READERS_ONLY}>{copy.searchLabel}</span>
      <input
        type={SEARCH_INPUT_TYPE}
        value={query}
        onChange={handleQueryChange}
        placeholder={copy.searchPlaceholder}
        className={s.input()}
      />
      <ClearSearch query={query} onQuery={onQuery} />
    </label>
  );
}

function LayoutPicker({ layout, onLayout }: Pick<Props, "layout" | "onLayout">) {
  const layoutOptions = TOPIC_LAYOUTS.map((option) => (
    <LayoutOption key={option} option={option} isChosen={layout === option} onLayout={onLayout} />
  ));
  return (
    <div role={LAYOUT_GROUP_ROLE} aria-label={copy.layoutLabel} className={s.layouts()}>
      {layoutOptions}
    </div>
  );
}

/** Search across the shown topics, and (on laptops) how wide the shelf should run. */
export function TopicToolbar({ query, onQuery, layout, onLayout, count }: Props) {
  const resultLine = copy.resultCount.replace("{n}", String(count));
  return (
    <div className={s.root()}>
      <SearchField query={query} onQuery={onQuery} />
      <span className={s.count()} aria-live={POLITE_UPDATES}>
        {resultLine}
      </span>
      <LayoutPicker layout={layout} onLayout={onLayout} />
    </div>
  );
}
