import React from "react";
import { CrumbLink, CrumbSeparator } from "@/components/Breadcrumbs";
import { AppLink } from "@/components/ui/primitives";
import { getSectionUrl, type ChapterNode, type FormatDefinition, type PartNode, type SectionNode } from "@/data/catalog";
import navCopy from "@/data/copy/navigation.json";
import { formatPage as s } from "./page.styles";

const { tocLink } = navCopy.formatPage;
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
    <nav className={s.crumbs()}>
      <CrumbLink href={partUrl} label={part.title} />
      <CrumbSeparator />
      <span>{chapter.title}</span>
      <CrumbSeparator />
      <CrumbLink href={getSectionUrl(section)} label={section.shortTitle} className={s.sectionLink()} />
      <CrumbSeparator />
      <span className={CURRENT_CRUMB_CLASS_NAME}>{format.title}</span>
    </nav>
  );
}

/** The strip under the header: where this page sits in the book, and the way back to the topic's contents. */
export const FormatBar = (place: FormatBarProps) => (
  <div className={s.bar()}>
    <div className={s.barInner()}>
      <FormatCrumbs {...place} />
      <AppLink href={getSectionUrl(place.section)} className={s.tocLink()}>
        {tocLink}
      </AppLink>
    </div>
  </div>
);
