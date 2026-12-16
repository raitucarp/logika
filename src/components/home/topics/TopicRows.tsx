import React from "react";
import { groupBy } from "lodash-es";
import { TopicRow } from "./TopicRow";
import { topicRows as s } from "./TopicRows.styles";
import type { TopicCardData, TopicScope } from "./topicData";
import type { TopicLayout } from "./useTopicLayout";

interface Props {
  scopes: TopicScope[];
  cards: TopicCardData[];
  layout: TopicLayout;
  onSeeAll: (key: string) => void;
}

/** Every published chapter in reading order, each as its own sideways shelf; chapters a search empties drop out. */
export function TopicRows({ scopes, cards, layout, onSeeAll }: Props) {
  const byChapter = groupBy(cards, "scope");
  const rows = scopes.filter((sc) => byChapter[sc.key]?.length);
  return (
    <div className={s.list()}>
      {rows.map((sc) => (
        <TopicRow key={sc.key} scope={sc} cards={byChapter[sc.key]} layout={layout} onSeeAll={onSeeAll} />
      ))}
    </div>
  );
}
