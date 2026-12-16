"use client";

import React, { useDeferredValue, useRef, useState } from "react";
import { AppLink } from "@/components/ui/primitives";
import { heading } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import { ScopeMenu } from "./ScopeMenu";
import { TopicCard } from "./TopicCard";
import { TopicRows } from "./TopicRows";
import { topics as s } from "./TopicExplorer.styles";
import { TopicToolbar } from "./TopicToolbar";
import { ALL_SCOPE, foldText, type TopicCardData, type TopicScope } from "./topicData";
import { useTopicLayout } from "./useTopicLayout";

const { home } = pagesCopy;
const copy = home.topics;

interface Props {
  scopes: TopicScope[];
  cards: TopicCardData[];
  initialScope: string;
}

/** The topic shelf: pick a chapter from any stage, search within it, and set how wide it runs. */
export function TopicExplorer({ scopes, cards, initialScope }: Props) {
  const [scopeKey, setScopeKey] = useState(initialScope);
  const [query, setQuery] = useState("");
  const [layout, setLayout] = useTopicLayout();
  const shelf = useRef<HTMLElement>(null);
  const openChapter = (key: string) => {
    setScopeKey(key);
    shelf.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const needle = foldText(useDeferredValue(query).trim());
  const scope = scopes.find((sc) => sc.key === scopeKey) ?? scopes[0];
  const shown = cards
    .filter((card) => scope.key === ALL_SCOPE || card.scope === scope.key)
    .filter((card) => needle.split(/\s+/).every((word) => card.haystack.includes(word)));

  return (
    <section ref={shelf} className={s.section({ layout })}>
      <div className={s.header()}>
        <div>
          <div className={s.eyebrow()}>
            <span>{scope.gate} ·</span>
            <ScopeMenu scopes={scopes} current={scope} onPick={setScopeKey} />
          </div>
          <h2 className={heading({ level: "section", spacing: "tight" })}>{scope.heading}</h2>
        </div>
        <AppLink href="/jelajah/" className={s.allLink()}>
          {home.topicsAllLink}
        </AppLink>
      </div>

      {scope.live && <TopicToolbar query={query} onQuery={setQuery} layout={layout} onLayout={setLayout} count={shown.length} />}

      {!scope.live ? (
        <div className={s.empty()}>
          <p className={s.emptyTitle()}>{copy.soonTitle}</p>
          <p className={s.emptyBody()}>{scope.description}</p>
          <AppLink href="/jelajah/" className={s.emptyAction()}>
            {copy.soonCta}
          </AppLink>
        </div>
      ) : shown.length && scope.key === ALL_SCOPE ? (
        <TopicRows scopes={scopes} cards={shown} layout={layout} onSeeAll={openChapter} />
      ) : shown.length ? (
        <div className={s.grid({ layout })}>
          {shown.map((card) => (
            <TopicCard key={card.id} card={card} layout={layout} />
          ))}
        </div>
      ) : (
        <div className={s.empty()}>
          <p className={s.emptyBody()}>{copy.empty.replace("{q}", query.trim())}</p>
          <button type="button" onClick={() => setQuery("")} className={s.emptyAction()}>
            {copy.searchClear}
          </button>
        </div>
      )}
    </section>
  );
}
