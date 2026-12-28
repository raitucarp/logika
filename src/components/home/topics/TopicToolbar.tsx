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
import { topicToolbar as topicToolbarStyles } from "./TopicToolbar.styles";
import { TOPIC_LAYOUTS, type TopicLayout } from "./useTopicLayout";
import { map, replace } from "lodash-es";
import { iconStyle } from "@/components/ui/recipes";

type Option = "ringkas" | "standar" | "penuh" | "rapat";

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
const SEARCH_ICON_CLASS_NAME = iconStyle({ tone: "muted", shrink: true });
const LAYOUT_GROUP_ROLE = "radiogroup";
const LAYOUT_OPTION_ROLE = "radio";

type ClearSearchProps = Pick<Props, "query" | "onQuery">;

/** The clear button, shown only while there is something to clear. */
function ClearSearch({ query, onQuery }: ClearSearchProps) {
  if (!query) return null;
  const handleClear = () => onQuery(EMPTY_QUERY);
  return (
    <button
      type={BUTTON_TYPE}
      onClick={handleClear}
      aria-label={copy.searchClear}
      className={topicToolbarStyles.clear()}
    >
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
      className={topicToolbarStyles.layout({ on: isChosen })}
    >
      <LayoutIcon className={ICON_SIZES.sm} />
      {copy.layouts[option]}
    </button>
  );
}

function SearchField({ query, onQuery }: ClearSearchProps) {
  const handleQueryChange = ({ target: { value } }: React.ChangeEvent<HTMLInputElement>) => onQuery(value);
  return (
    <label className={topicToolbarStyles.search()}>
      <PiMagnifyingGlassBold className={SEARCH_ICON_CLASS_NAME} aria-hidden={IS_HIDDEN_FROM_READERS} />
      <span className={READERS_ONLY}>{copy.searchLabel}</span>
      <input
        type={SEARCH_INPUT_TYPE}
        value={query}
        onChange={handleQueryChange}
        placeholder={copy.searchPlaceholder}
        className={topicToolbarStyles.input()}
      />
      <ClearSearch query={query} onQuery={onQuery} />
    </label>
  );
}

type LayoutPickerProps = Pick<Props, "layout" | "onLayout">;

function LayoutPicker({ layout, onLayout }: LayoutPickerProps) {
  const renderLayoutOption = (option: Option) => (
    <LayoutOption key={option} option={option} isChosen={layout === option} onLayout={onLayout} />
  );
  const layoutOptions = map(TOPIC_LAYOUTS, renderLayoutOption);
  return (
    <div role={LAYOUT_GROUP_ROLE} aria-label={copy.layoutLabel} className={topicToolbarStyles.layouts()}>
      {layoutOptions}
    </div>
  );
}

/** How many topics the search leaves, read out as it changes. */
function ResultCount({ count }: Pick<Props, "count">) {
  const resultLine = replace(copy.resultCount, "{n}", String(count));
  return (
    <span className={topicToolbarStyles.count()} aria-live={POLITE_UPDATES}>
      {resultLine}
    </span>
  );
}

interface ToolbarFrameProps {
  readonly children: React.ReactNode;
}

const ToolbarFrame = ({ children }: ToolbarFrameProps) => <div className={topicToolbarStyles.root()}>{children}</div>;

/** Search across the shown topics, and (on laptops) how wide the shelf should run. */
export function TopicToolbar({ query, onQuery, layout, onLayout, count }: Props) {
  return (
    <ToolbarFrame>
      <SearchField query={query} onQuery={onQuery} />
      <ResultCount count={count} />
      <LayoutPicker layout={layout} onLayout={onLayout} />
    </ToolbarFrame>
  );
}
