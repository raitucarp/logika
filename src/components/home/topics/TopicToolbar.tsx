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
  query: string;
  onQuery: (q: string) => void;
  layout: TopicLayout;
  onLayout: (l: TopicLayout) => void;
  count: number;
}

/** Search across the shown topics, and (on laptops) how wide the shelf should run. */
export function TopicToolbar({ query, onQuery, layout, onLayout, count }: Props) {
  return (
    <div className={s.root()}>
      <label className={s.search()}>
        <PiMagnifyingGlassBold className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
        <span className="sr-only">{copy.searchLabel}</span>
        <input type="search" value={query} onChange={(e) => onQuery(e.target.value)} placeholder={copy.searchPlaceholder} className={s.input()} />
        {query && (
          <button type="button" onClick={() => onQuery("")} aria-label={copy.searchClear} className={s.clear()}>
            <PiXBold className="h-3.5 w-3.5" />
          </button>
        )}
      </label>
      <span className={s.count()} aria-live="polite">
        {copy.resultCount.replace("{n}", String(count))}
      </span>
      <div role="radiogroup" aria-label={copy.layoutLabel} className={s.layouts()}>
        {TOPIC_LAYOUTS.map((option) => {
          const Icon = ICONS[option];
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={layout === option}
              onClick={() => onLayout(option)}
              className={s.layout({ on: layout === option })}
            >
              <Icon className="h-3.5 w-3.5" />
              {copy.layouts[option]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
