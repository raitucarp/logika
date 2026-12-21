import React from "react";
import { match } from "ts-pattern";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import pagesCopy from "@/data/copy/pages.json";
import { SITE_ROUTES } from "@/data/routes";
import { TopicCard } from "./TopicCard";
import { TopicRows } from "./TopicRows";
import { topics as topicsStyles } from "./TopicExplorer.styles";
import { ALL_SCOPE, type TopicCardData, type TopicScope } from "./topicData";
import type { TopicLayout } from "./useTopicLayout";
import { map, trim, replace } from "lodash-es";

const { soonTitle, soonCta: soonAction, empty: emptyTemplate, searchClear } = pagesCopy.home.topics;

/** What the shelf shows: a "coming soon" note, every chapter as rows, one chapter's grid, or "nothing found". */
type ShelfView = "soon" | "rows" | "grid" | "nothing";

const whenNotLive = () => "soon" as const;
const whenCardsAndAll = () => "rows" as const;
const whenCards = () => "grid" as const;
const otherwiseNothing = () => "nothing" as const;

export const shelfViewOf = (scope: TopicScope, shownCount: number): ShelfView =>
  match({ isLive: scope.live, hasCards: shownCount > 0, isAll: scope.key === ALL_SCOPE })
    .with({ isLive: false }, whenNotLive)
    .with({ hasCards: true, isAll: true }, whenCardsAndAll)
    .with({ hasCards: true }, whenCards)
    .otherwise(otherwiseNothing);

interface SoonNoteProps {
  readonly scope: TopicScope;
}

/** A chapter not open yet: what it will hold, and where to look meanwhile. */
const SoonNote = ({ scope }: SoonNoteProps) => (
  <div className={topicsStyles.empty()}>
    <p className={topicsStyles.emptyTitle()}>{soonTitle}</p>
    <p className={topicsStyles.emptyBody()}>{scope.description}</p>
    <AppLink href={SITE_ROUTES.catalog} className={topicsStyles.emptyAction()}>
      {soonAction}
    </AppLink>
  </div>
);

type TopicGridProps = Pick<ShelfBodyProps, "shownCards" | "layout">;

function TopicGrid({ shownCards, layout }: TopicGridProps) {
  const renderTopicCard = (card: TopicCardData) => <TopicCard key={card.id} card={card} layout={layout} />;
  const topicCards = map(shownCards, renderTopicCard);
  return <div className={topicsStyles.grid({ layout })}>{topicCards}</div>;
}

type NothingFoundProps = Pick<ShelfBodyProps, "query" | "clearQuery">;

/** No topic holds every searched word; one press clears the search. */
function NothingFound({ query, clearQuery }: NothingFoundProps) {
  const nothingFoundLine = replace(emptyTemplate, "{q}", trim(query));
  return (
    <div className={topicsStyles.empty()}>
      <p className={topicsStyles.emptyBody()}>{nothingFoundLine}</p>
      <button type={BUTTON_TYPE} onClick={clearQuery} className={topicsStyles.emptyAction()}>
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
  const whenSoon = () => <SoonNote scope={scope} />;
  const whenRows = () => <TopicRows scopes={scopes} cards={shownCards} layout={layout} onSeeAll={openChapter} />;
  const whenGrid = () => <TopicGrid shownCards={shownCards} layout={layout} />;
  const whenNothing = () => <NothingFound query={query} clearQuery={clearQuery} />;
  return match(shelfViewOf(scope, shownCards.length))
    .with("soon", whenSoon)
    .with("rows", whenRows)
    .with("grid", whenGrid)
    .with("nothing", whenNothing)
    .exhaustive();
}
