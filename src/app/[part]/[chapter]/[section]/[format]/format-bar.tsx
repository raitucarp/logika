import React from "react";
import { CrumbLink, CrumbSeparator } from "@/components/Breadcrumbs";
import { AppLink } from "@/components/ui/primitives";
import {
  getChapterUrl,
  getSectionUrl,
  type ChapterNode,
  type FormatDefinition,
  type PartNode,
  type SectionNode,
} from "@/data/catalog";
import navigationCopy from "@/data/copy/navigation.json";
import { formatPage as formatPageStyles } from "./page.styles";

const { tocLink: tableOfContentsLink } = navigationCopy.formatPage;
const CURRENT_CRUMB_CLASS_NAME = "font-semibold text-primary";

interface FormatBarProps {
  readonly part: PartNode;
  readonly chapter: ChapterNode;
  readonly section: SectionNode;
  readonly format: FormatDefinition;
}

/** Part, chapter and topic, down to the format being read. */
function FormatCrumbs({ part, chapter, section, format }: FormatBarProps) {
  const partUrl = `/${part.slug}`;
  return (
    <nav className={formatPageStyles.crumbs()}>
      <CrumbLink href={partUrl} label={part.title} />
      <CrumbSeparator />
      <CrumbLink href={getChapterUrl(chapter)} label={chapter.title} />
      <CrumbSeparator />
      <CrumbLink href={getSectionUrl(section)} label={section.shortTitle} className={formatPageStyles.sectionLink()} />
      <CrumbSeparator />
      <span className={CURRENT_CRUMB_CLASS_NAME}>{format.title}</span>
    </nav>
  );
}

/** The strip under the header: where this page sits in the book, and the way back to the topic's contents. */
export const FormatBar = (place: FormatBarProps) => (
  <div className={formatPageStyles.bar()}>
    <div className={formatPageStyles.barInner()}>
      <FormatCrumbs {...place} />
      <AppLink href={getSectionUrl(place.section)} className={formatPageStyles.tableOfContentsLink()}>
        {tableOfContentsLink}
      </AppLink>
    </div>
  </div>
);
