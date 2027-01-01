import { filter, isEmpty, map } from "lodash-es";
import React, { type ReactNode } from "react";
import { getSectionUrl, type SectionNode } from "@/data/catalog";
import { AppLink } from "@/components/ui/primitives";
import navigationCopy from "@/data/copy/navigation.json";
import { footerTopicIndex as footerTopicIndexStyles } from "./FooterTopicIndex.styles";
import { PreviewBadge } from "@/components/preview/PreviewMarks";
import { isSectionPreview } from "@/data/section-preview";
import type { ChapterColumnProps, IsLiveInput, NumberedChapter, SoonChaptersProps } from "./footer-topic-index-types";

const { soonCountSuffix, soonHeading, chapterPrefix, sectionCountSuffix } = navigationCopy.footer;

const IS_NUMBERED = true;

const isLive = ({ status }: IsLiveInput) => status === "live";

interface ColumnFrameProps {
  readonly label: string;
  readonly heading: string;
  readonly isNumbered: boolean;
  readonly children: ReactNode;
}

/** A footer column: a small label, a heading, then its list, numbered when its items are. */
function ColumnFrame({ label, heading, isNumbered, children }: ColumnFrameProps) {
  const list = isNumbered ? (
    <ol className={footerTopicIndexStyles.topicList()}>{children}</ol>
  ) : (
    <ul className={footerTopicIndexStyles.list()}>{children}</ul>
  );
  return (
    <div>
      <div className={footerTopicIndexStyles.chapterNo()}>{label}</div>
      <h3 className={footerTopicIndexStyles.chapterTitle()}>{heading}</h3>
      {list}
    </div>
  );
}

interface SectionItemProps {
  readonly section: SectionNode;
  readonly sectionNumber: number;
}

/**
 * One open topic, numbered as on the home page; its list's `.footer-topic-list` rule styles all three parts. The
 * "Pratinjau" mark sits inside the link, out of reach of the rule for the number's span.
 */
function SectionItem({ section, sectionNumber }: SectionItemProps) {
  const sectionUrl = getSectionUrl(section);
  const isPreview = isSectionPreview(section);
  return (
    <li>
      <span>{sectionNumber}</span>
      <AppLink href={sectionUrl}>
        {section.title} <PreviewBadge isPreview={isPreview} />
      </AppLink>
    </li>
  );
}

/** One open chapter: its number, title and numbered topic links. */
export function ChapterColumn({ chapter, chapterNumber, sectionNumbers }: ChapterColumnProps) {
  const { title, sections } = chapter;
  const liveSections = filter(sections, isLive);
  const chapterLabel = `${chapterPrefix} ${chapterNumber} · ${liveSections.length} ${sectionCountSuffix}`;
  const renderSectionItem = (section: SectionNode) => (
    <SectionItem key={section.id} section={section} sectionNumber={sectionNumbers[section.id]} />
  );
  const sectionItems = map(liveSections, renderSectionItem);
  return (
    <ColumnFrame label={chapterLabel} heading={title} isNumbered={IS_NUMBERED}>
      {sectionItems}
    </ColumnFrame>
  );
}

/** A chapter not open yet, by number and title, without a link. */
function SoonItem({ chapter: { title }, chapterNumber }: NumberedChapter) {
  const soonLine = `${chapterPrefix} ${chapterNumber} · ${title}`;
  return <li className={footerTopicIndexStyles.soonItem()}>{soonLine}</li>;
}

const renderSoonItem = (numberedChapter: NumberedChapter) => (
  <SoonItem key={numberedChapter.chapter.id} {...numberedChapter} />
);

/** Chapters not open yet, listed by number and title without links; nothing when every chapter is open. */
export function SoonChapters({ soonChapters }: SoonChaptersProps) {
  if (isEmpty(soonChapters)) return null;
  const soonCountLabel = `${soonChapters.length} ${soonCountSuffix}`;
  const soonItems = map(soonChapters, renderSoonItem);
  return (
    <ColumnFrame label={soonCountLabel} heading={soonHeading} isNumbered={!IS_NUMBERED}>
      {soonItems}
    </ColumnFrame>
  );
}
