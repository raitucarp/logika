import { filter, isEmpty, map } from "lodash-es";
import React, { type ReactNode } from "react";
import { getChapterUrl } from "@/data/catalog";
import { AppLink } from "@/components/ui/primitives";
import navigationCopy from "@/data/copy/navigation.json";
import { footerTopicIndex as footerTopicIndexStyles } from "./FooterTopicIndex.styles";
import type { IsLiveInput, NumberedChapter, SoonChaptersProps } from "./footer-topic-index-types";

const { soonCountSuffix, soonHeading, chapterPrefix, sectionCountSuffix } = navigationCopy.footer;

const isLive = ({ status }: IsLiveInput) => status === "live";

interface ColumnFrameProps {
  readonly label: string;
  readonly heading: ReactNode;
  readonly children?: ReactNode;
}

/** A footer column: a small label, a heading, then its list when it has one. */
const ColumnFrame = ({ label, heading, children }: ColumnFrameProps) => (
  <div>
    <div className={footerTopicIndexStyles.chapterNo()}>{label}</div>
    <h3 className={footerTopicIndexStyles.chapterTitle()}>{heading}</h3>
    {children}
  </div>
);

/**
 * One open chapter: its number, how many topics it opens, and its title linking to the chapter, where its topics are
 * listed. The footer comes with every page, so it names chapters only; listing every topic here would send the whole
 * catalogue again with each page.
 */
export function ChapterColumn({ chapter, chapterNumber }: NumberedChapter) {
  const { title, sections } = chapter;
  const liveSectionCount = filter(sections, isLive).length;
  const chapterLabel = `${chapterPrefix} ${chapterNumber} · ${liveSectionCount} ${sectionCountSuffix}`;
  const chapterUrl = getChapterUrl(chapter);
  const chapterLink = (
    <AppLink href={chapterUrl} className={footerTopicIndexStyles.link()}>
      {title}
    </AppLink>
  );
  return <ColumnFrame label={chapterLabel} heading={chapterLink} />;
}

/** A chapter not open yet, by number and title, without a link. */
function SoonItem({ chapter: { title }, chapterNumber }: NumberedChapter) {
  const soonLine = `${chapterPrefix} ${chapterNumber} · ${title}`;
  return <li className={footerTopicIndexStyles.soonItem()}>{soonLine}</li>;
}

const renderSoonItem = (numberedChapter: NumberedChapter) => (
  <SoonItem key={numberedChapter.chapter.id} {...numberedChapter} />
);

interface SoonListProps {
  readonly children: ReactNode;
}

const SoonList = ({ children }: SoonListProps) => <ul className={footerTopicIndexStyles.list()}>{children}</ul>;

/** Chapters not open yet, listed by number and title without links; nothing when every chapter is open. */
export function SoonChapters({ soonChapters }: SoonChaptersProps) {
  if (isEmpty(soonChapters)) return null;
  const soonCountLabel = `${soonChapters.length} ${soonCountSuffix}`;
  const soonItems = map(soonChapters, renderSoonItem);
  return (
    <ColumnFrame label={soonCountLabel} heading={soonHeading}>
      <SoonList>{soonItems}</SoonList>
    </ColumnFrame>
  );
}
