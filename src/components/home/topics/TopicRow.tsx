"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { PiCaretLeftBold, PiCaretRightBold } from "react-icons/pi";
import pagesCopy from "@/data/copy/pages.json";
import { TopicCard } from "./TopicCard";
import { topicRows as s } from "./TopicRows.styles";
import type { TopicCardData, TopicScope } from "./topicData";
import type { TopicLayout } from "./useTopicLayout";

const copy = pagesCopy.home.topics;
/** How much of the visible track one arrow press slides. */
const PAGE_SHARE = 0.85;
/** Pixels of slack before an end counts as reached, so rounding never leaves an arrow lit. */
const EDGE_SLACK = 4;

interface Props {
  scope: TopicScope;
  cards: TopicCardData[];
  layout: TopicLayout;
  onSeeAll: (key: string) => void;
}

/** One chapter's shelf: its name, a way to open the whole chapter, and its sections sliding sideways. */
export function TopicRow({ scope, cards, layout, onSeeAll }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const [ends, setEnds] = useState({ start: true, end: true });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEnds({
      start: el.scrollLeft <= EDGE_SLACK,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - EDGE_SLACK,
    });
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, cards.length, layout]);

  const slide = (dir: -1 | 1) => {
    const el = track.current;
    el?.scrollBy({ left: dir * el.clientWidth * PAGE_SHARE, behavior: "smooth" });
  };

  return (
    <section className={s.row()} aria-label={scope.label}>
      <div className={s.head()}>
        <div className={s.titleWrap()}>
          <h3 className={s.title()}>{scope.label}</h3>
          <span className={s.meta()}>
            {scope.gate} · {copy.rowCount.replace("{n}", String(cards.length))}
          </span>
        </div>
        <button type="button" className={s.seeAll()} onClick={() => onSeeAll(scope.key)}>
          {copy.rowSeeAll}
        </button>
      </div>
      <div className={s.trackWrap()}>
        <button
          type="button"
          className={s.arrow({ side: "left" })}
          onClick={() => slide(-1)}
          disabled={ends.start}
          aria-label={copy.rowPrev.replace("{name}", scope.label)}
        >
          <PiCaretLeftBold className="h-5 w-5" />
        </button>
        <div ref={track} onScroll={measure} className={s.track({ tight: layout === "rapat" })}>
          {cards.map((card) => (
            <div key={card.id} className={s.item({ layout })}>
              <TopicCard card={card} layout={layout} />
            </div>
          ))}
        </div>
        <button
          type="button"
          className={s.arrow({ side: "right" })}
          onClick={() => slide(1)}
          disabled={ends.end}
          aria-label={copy.rowNext.replace("{name}", scope.label)}
        >
          <PiCaretRightBold className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}
