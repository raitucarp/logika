import React from "react";
import { match } from "ts-pattern";
import { AppLink } from "@/components/ui/primitives";
import pagesCopy from "@/data/copy/pages.json";
import { TopicCard } from "./TopicCard";
import { TopicRows } from "./TopicRows";
import { topics as s } from "./TopicExplorer.styles";
import { ALL_SCOPE, type TopicCardData, type TopicScope } from "./topicData";
import type { TopicLayout } from "./useTopicLayout";

const { soonTitle, soonCta, empty: emptyTemplate, searchClear } = pagesCopy.home.topics;

/** What the shelf shows: a "coming soon" note, every chapter as rows, one chapter's grid, or "nothing found". */
type ShelfView = "soon" | "rows" | "grid" | "nothing";

export const shelfViewOf = (scope: TopicScope, shownCount: number): ShelfView =>
  match({ isLive: scope.live, hasCards: shownCount > 0, isAll: scope.key === ALL_SCOPE })
    .with({ isLive: false }, () => "soon" as const)
    .with({ hasCards: true, isAll: true }, () => "rows" as const)
    .with({ hasCards: true }, () => "grid" as const)
    .otherwise(() => "nothing" as const);

interface ShelfBodyProps {
  readonly scope: TopicScope;
  readonly scopes: TopicScope[];
  readonly shownCards: TopicCardData[];
  readonly layout: TopicLayout;
  readonly query: string;
  readonly openChapter: (key: string) => void;
  readonly clearQuery: () => void;
}

export function TopicShelfBody({ scope, scopes, shownCards, layout, query, openChapter, clearQuery }: ShelfBodyProps) {
  return match(shelfViewOf(scope, shownCards.length))
    .with("soon", () => (
      <div className={s.empty()}>
        <p className={s.emptyTitle()}>{soonTitle}</p>
        <p className={s.emptyBody()}>{scope.description}</p>
        <AppLink href="/jelajah/" className={s.emptyAction()}>
          {soonCta}
        </AppLink>
      </div>
    ))
    .with("rows", () => <TopicRows scopes={scopes} cards={shownCards} layout={layout} onSeeAll={openChapter} />)
    .with("grid", () => {
      const topicCards = shownCards.map((card) => <TopicCard key={card.id} card={card} layout={layout} />);
      return <div className={s.grid({ layout })}>{topicCards}</div>;
    })
    .with("nothing", () => {
      const nothingFoundLine = emptyTemplate.replace("{q}", query.trim());
      return (
        <div className={s.empty()}>
          <p className={s.emptyBody()}>{nothingFoundLine}</p>
          <button type="button" onClick={clearQuery} className={s.emptyAction()}>
            {searchClear}
          </button>
        </div>
      );
    })
    .exhaustive();
}
