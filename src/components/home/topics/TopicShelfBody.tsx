import React from "react";
import { match } from "ts-pattern";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import pagesCopy from "@/data/copy/pages.json";
import { SITE_ROUTES } from "@/data/routes";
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

/** A chapter not open yet: what it will hold, and where to look meanwhile. */
const SoonNote = ({ scope }: { readonly scope: TopicScope }) => (
  <div className={s.empty()}>
    <p className={s.emptyTitle()}>{soonTitle}</p>
    <p className={s.emptyBody()}>{scope.description}</p>
    <AppLink href={SITE_ROUTES.catalog} className={s.emptyAction()}>
      {soonCta}
    </AppLink>
  </div>
);

function TopicGrid({ shownCards, layout }: Pick<ShelfBodyProps, "shownCards" | "layout">) {
  const topicCards = shownCards.map((card) => <TopicCard key={card.id} card={card} layout={layout} />);
  return <div className={s.grid({ layout })}>{topicCards}</div>;
}

/** No topic holds every searched word; one press clears the search. */
function NothingFound({ query, clearQuery }: Pick<ShelfBodyProps, "query" | "clearQuery">) {
  const nothingFoundLine = emptyTemplate.replace("{q}", query.trim());
  return (
    <div className={s.empty()}>
      <p className={s.emptyBody()}>{nothingFoundLine}</p>
      <button type={BUTTON_TYPE} onClick={clearQuery} className={s.emptyAction()}>
        {searchClear}
      </button>
    </div>
  );
}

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
    .with("soon", () => <SoonNote scope={scope} />)
    .with("rows", () => <TopicRows scopes={scopes} cards={shownCards} layout={layout} onSeeAll={openChapter} />)
    .with("grid", () => <TopicGrid shownCards={shownCards} layout={layout} />)
    .with("nothing", () => <NothingFound query={query} clearQuery={clearQuery} />)
    .exhaustive();
}
