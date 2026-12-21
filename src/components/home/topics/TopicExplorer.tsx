"use client";

import React, { useDeferredValue, useRef, useState } from "react";
import { routeLookOf } from "@/components/navigation/route-looks";
import { ICON_SIZES, IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { heading } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import { SITE_ROUTES } from "@/data/routes";
import { foldText } from "@/lib/fold-text";
import { ScopeMenu } from "./ScopeMenu";
import { TopicShelfBody } from "./TopicShelfBody";
import { topics as topicsStyles } from "./TopicExplorer.styles";
import { TopicToolbar } from "./TopicToolbar";
import { ALL_SCOPE, type TopicCardData, type TopicScope } from "./topicData";
import { useTopicLayout, type TopicLayout } from "./useTopicLayout";
import { trim, split, find, includes, every, filter } from "lodash-es";

const { topicsAllLink } = pagesCopy.home;
const { icon: CatalogIcon } = routeLookOf(SITE_ROUTES.catalog);
const HEADING_CLASS_NAME = heading({ level: "section", spacing: "tight" });
const SCROLL_TO_SHELF = { behavior: "smooth", block: "start" } as const;
const WHITESPACE = /\s+/;

interface Props {
  readonly scopes: TopicScope[];
  readonly cards: TopicCardData[];
  readonly initialScope: string;
}

/** The chosen chapter (or the first, for an unknown key) and its cards that hold every searched word. */
function useShownTopics(scopes: TopicScope[], cards: TopicCardData[], scopeKey: string, query: string) {
  const deferredQuery = useDeferredValue(query);
  const searchedWords = split(foldText(trim(deferredQuery)), WHITESPACE);
  const isScopeKey = ({ key }: TopicScope) => key === scopeKey;
  const scope = find(scopes, isScopeKey) ?? scopes[0];
  const isInScope = ({ scope: cardScope }: TopicCardData) => scope.key === ALL_SCOPE || cardScope === scope.key;
  const hasEveryWord = ({ haystack }: TopicCardData) => {
    const isInHaystack = (word: string) => includes(haystack, word);
    return every(searchedWords, isInHaystack);
  };
  const shownCards = filter(filter(cards, isInScope), hasEveryWord);
  return { scope, shownCards };
}

type LiveToolbarProps = React.ComponentProps<typeof TopicToolbar> & { readonly isLive: boolean };

/** The search and width controls, for a chapter that has topics to search. */
function LiveToolbar({ isLive, ...toolbarProps }: LiveToolbarProps) {
  if (!isLive) return null;
  return <TopicToolbar {...toolbarProps} />;
}

interface ShelfHeaderProps {
  readonly scopes: TopicScope[];
  readonly scope: TopicScope;
  readonly onPick: (key: string) => void;
}

/** Which chapter the shelf shows, the menu to change it, and a link to the whole catalog. */
function ShelfHeader({ scopes, scope, onPick }: ShelfHeaderProps) {
  const { gate, heading: scopeHeading } = scope;
  const gateLine = `${gate} ·`;
  return (
    <div className={topicsStyles.header()}>
      <div>
        <div className={topicsStyles.eyebrow()}>
          <span>{gateLine}</span>
          <ScopeMenu scopes={scopes} current={scope} onPick={onPick} />
        </div>
        <h2 className={HEADING_CLASS_NAME}>{scopeHeading}</h2>
      </div>
      <AppLink href={SITE_ROUTES.catalog} className={topicsStyles.allLink()}>
        <CatalogIcon className={ICON_SIZES.sm} aria-hidden={IS_HIDDEN_FROM_READERS} />
        {topicsAllLink}
      </AppLink>
    </div>
  );
}

interface ShelfSectionProps {
  readonly shelfRef: React.RefObject<HTMLElement | null>;
  readonly layout: TopicLayout;
  readonly children: React.ReactNode;
}

const ShelfSection = ({ shelfRef, layout, children }: ShelfSectionProps) => (
  <section ref={shelfRef} className={topicsStyles.section({ layout })}>
    {children}
  </section>
);

/** The topic shelf: pick a chapter from any stage, search within it, and set how wide it runs. */
export function TopicExplorer({ scopes, cards, initialScope }: Props) {
  const [scopeKey, setScopeKey] = useState(initialScope);
  const [query, setQuery] = useState("");
  const [layout, setLayout] = useTopicLayout();
  const shelfRef = useRef<HTMLElement>(null);
  const { scope, shownCards } = useShownTopics(scopes, cards, scopeKey, query);

  const openChapter = (key: string) => {
    setScopeKey(key);
    shelfRef.current?.scrollIntoView(SCROLL_TO_SHELF);
  };
  const clearQuery = () => setQuery("");

  return (
    <ShelfSection shelfRef={shelfRef} layout={layout}>
      <ShelfHeader scopes={scopes} scope={scope} onPick={setScopeKey} />

      <LiveToolbar
        isLive={scope.live}
        query={query}
        onQuery={setQuery}
        layout={layout}
        onLayout={setLayout}
        count={shownCards.length}
      />

      <TopicShelfBody
        scope={scope}
        scopes={scopes}
        shownCards={shownCards}
        layout={layout}
        query={query}
        openChapter={openChapter}
        clearQuery={clearQuery}
      />
    </ShelfSection>
  );
}
