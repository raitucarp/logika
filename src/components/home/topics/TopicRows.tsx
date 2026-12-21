import React from "react";
import { groupBy, filter, map } from "lodash-es";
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

interface RowListProps {
  readonly children: React.ReactNode;
}

const RowList = ({ children }: RowListProps) => <div className={topicRowsStyles.list()}>{children}</div>;

/** Every published chapter in reading order, each as its own sideways shelf; chapters a search empties drop out. */
export function TopicRows({ scopes, cards, layout, onSeeAll }: Props) {
  const cardsByChapter = groupBy(cards, "scope");
  const hasLength = ({ key }: TopicScope) => cardsByChapter[key]?.length;
  const chaptersWithCards = filter(scopes, hasLength);
  const renderChapterRow = (scope: TopicScope) => (
    <TopicRow key={scope.key} scope={scope} cards={cardsByChapter[scope.key]} layout={layout} onSeeAll={onSeeAll} />
  );
  const chapterRows = map(chaptersWithCards, renderChapterRow);
  return <RowList>{chapterRows}</RowList>;
}
