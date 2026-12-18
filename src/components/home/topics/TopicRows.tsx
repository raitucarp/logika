import React from "react";
import { groupBy } from "lodash-es";
import { TopicRow } from "./TopicRow";
import { topicRows as s } from "./TopicRows.styles";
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
  const chaptersWithCards = scopes.filter(({ key }) => cardsByChapter[key]?.length);
  const chapterRows = chaptersWithCards.map((scope) => (
    <TopicRow key={scope.key} scope={scope} cards={cardsByChapter[scope.key]} layout={layout} onSeeAll={onSeeAll} />
  ));
  return <div className={s.list()}>{chapterRows}</div>;
}
