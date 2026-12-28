"use client";

import React from "react";
import { AppLink } from "@/components/ui/primitives";
import { getSectionFormats, getSectionUrl, type SectionNode } from "@/data/catalog";
import type { CurriculumNode } from "@/lib/curriculum/graph";
import { sectionTopicLevel } from "@/lib/curriculum/mastery";
import skilltreeCopy from "@/data/copy/skilltree.json";
import type { CurriculumModel } from "./useCurriculumModel";
import { MasteryPips } from "./MasteryPips";
import { chapterDetail as chapterDetailStyles } from "./ChapterDetail.styles";
import { ClassSpan, ListItem } from "./TreePieces";
import { flexBox } from "@/components/ui/recipes";

const { soon, formatsSuffix } = skilltreeCopy.inspector;
const CLASS_NAMES = {
  name: "truncate",
  progress: flexBox(),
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
  const formatsLine = `${(doneFormats ?? []).length}/${getSectionFormats(liveSection).length} ${formatsSuffix}`;
  return (
    <ListItem>
      <AppLink href={getSectionUrl(liveSection)} className={CLASS_NAMES.publishedTopic}>
        <ClassSpan className={CLASS_NAMES.name}>{topicName}</ClassSpan>
        <ClassSpan className={CLASS_NAMES.progress}>
          <ClassSpan className={chapterDetailStyles.topicMeta()}>{formatsLine}</ClassSpan>
          <MasteryPips level={sectionTopicLevel(liveSection, model.progress.done)} />
        </ClassSpan>
      </AppLink>
    </ListItem>
  );
}
