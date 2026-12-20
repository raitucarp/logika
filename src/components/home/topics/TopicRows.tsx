import React from "react";
import { groupBy } from "lodash-es";
import { TopicRow } from "./TopicRow";
import { topicRows as topicRowsStyles } from "./TopicRows.styles";
import type { TopicCardData, TopicScope } from "./topicData";
import type { TopicLayout } from "./useTopicLayout";

interface Props {
  readonly scopes: TopicScope[];
  readonly cards: TopicCardData[];
  readonly layout: TopicLayout;
  readonly onSeeAll: (key: string) => void;
}

/** Every published chapter in reading order, each as its own sideways shelf; chapters a search empties drop out. */
export function TopicRows({ scopes, cards, layout, onSeeAll }: Props) {
  const cardsByChapter = groupBy(cards, "scope");
  const hasLength = ({ key }: TopicScope) => cardsByChapter[key]?.length;
  const chaptersWithCards = scopes.filter(hasLength);
  const renderChapterRow = (scope: TopicScope) => (
    <TopicRow key={scope.key} scope={scope} cards={cardsByChapter[scope.key]} layout={layout} onSeeAll={onSeeAll} />
  );
  const chapterRows = chaptersWithCards.map(renderChapterRow);
  return <div className={topicRowsStyles.list()}>{chapterRows}</div>;
}
