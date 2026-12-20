"use client";

import React from "react";
import { AppLink } from "@/components/ui/primitives";
import { FORMAT_SEQUENCE, getSectionUrl, type SectionNode } from "@/data/catalog";
import type { CurriculumNode } from "@/lib/curriculum/graph";
import { topicLevel } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";
import type { CurriculumModel } from "./useCurriculumModel";
import { MasteryPips } from "./TreeNodeButton";
import { chapterDetail as chapterDetailStyles } from "./ChapterDetail.styles";

const { soon, formatsSuffix } = skilltreeCopy.inspector;
const CLASS_NAMES = {
  name: "truncate",
  progress: "flex items-center gap-2",
  publishedTopic: chapterDetailStyles.topic({ published: true }),
} as const;

type TextbookSection = CurriculumNode["sections"][number];

interface SoonTopicProps {
  readonly section: TextbookSection;
}

const SoonTopic = ({ section }: SoonTopicProps) => (
  <li className={chapterDetailStyles.topic()}>
    <span className={CLASS_NAMES.name}>{section.title}</span>
    <span className={chapterDetailStyles.topicMeta()}>{soon}</span>
  </li>
);

interface TopicItemProps {
  readonly section: TextbookSection;
  readonly liveSection?: SectionNode;
  readonly model: CurriculumModel;
}

/** One textbook section: a link with format progress once published, otherwise its title marked "soon". */
export function TopicItem({ section, liveSection, model }: TopicItemProps) {
  if (!liveSection) return <SoonTopic section={section} />;
  const { id, shortTitle, title } = liveSection;
  const topicName = shortTitle || title;
  const doneFormats = model.progress.done[id];
  const formatsLine = `${(doneFormats ?? []).length}/${FORMAT_SEQUENCE.length} ${formatsSuffix}`;
  return (
    <li>
      <AppLink href={getSectionUrl(liveSection)} className={CLASS_NAMES.publishedTopic}>
        <span className={CLASS_NAMES.name}>{topicName}</span>
        <span className={CLASS_NAMES.progress}>
          <span className={chapterDetailStyles.topicMeta()}>{formatsLine}</span>
          <MasteryPips level={topicLevel(doneFormats)} />
        </span>
      </AppLink>
    </li>
  );
}
