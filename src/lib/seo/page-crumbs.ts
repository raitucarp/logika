/**
 * The one breadcrumb trail of every book page. The trail on screen and the BreadcrumbList search engines read are both
 * drawn from here, so they cannot drift apart.
 */
import { get } from "lodash-es";
import { getChapterBySlugs, getChapterUrl, getSectionUrl } from "@/data/catalog";
import type { ChapterNode, FormatDefinition, PartNode, SectionNode } from "@/data/catalog/types";
import { topicCardsFor } from "@/data/topic-cards";
import type { Crumb, PageLink } from "./json-linked-data";
import { HOME_CRUMB, crumbOf, pageLinkOf, partPath, slashed } from "./route-seo-copy";

export const partLinkOf = (part: PartNode): PageLink => pageLinkOf(part.title, partPath(part));

export const chapterLinkOf = (chapter: ChapterNode): PageLink =>
  pageLinkOf(chapter.title, slashed(getChapterUrl(chapter)));

export const sectionLinkOf = (section: SectionNode): PageLink =>
  pageLinkOf(section.title, slashed(getSectionUrl(section)));

/** The chapter a topic belongs to; every topic in the catalog has one. */
const chapterOf = ({ partSlug, chapterSlug }: SectionNode): ChapterNode | undefined =>
  getChapterBySlugs(partSlug, chapterSlug)?.chapter;

const chapterLinksOf = (section: SectionNode): readonly PageLink[] => {
  const chapter = chapterOf(section);
  return chapter ? [chapterLinkOf(chapter)] : [];
};

/** The page a topic sits directly under, the same one its breadcrumb names: the chapter, else the part. */
export const sectionParentLinkOf = (part: PartNode, section: SectionNode): PageLink => {
  const chapter = chapterOf(section);
  return chapter ? chapterLinkOf(chapter) : partLinkOf(part);
};

/**
 * The page's own title: the name of the actual story, poem or game this topic offers in that format, not the format's
 * name. The format's name stays as a label on the page itself.
 */
export const formatPageTitle = (section: SectionNode, formatDefinition: FormatDefinition): string =>
  get(topicCardsFor(section.slug), ["cards", formatDefinition.slug, "title"], formatDefinition.title);

export const partCrumbs = (part: PartNode): readonly Crumb[] => [HOME_CRUMB, crumbOf(part.title)];

export const chapterCrumbs = (part: PartNode, chapter: ChapterNode): readonly Crumb[] => [
  HOME_CRUMB,
  partLinkOf(part),
  crumbOf(chapter.title),
];

export const sectionCrumbs = (part: PartNode, section: SectionNode): readonly Crumb[] => [
  HOME_CRUMB,
  partLinkOf(part),
  ...chapterLinksOf(section),
  crumbOf(section.title),
];

export const formatCrumbs = (
  part: PartNode,
  section: SectionNode,
  formatDefinition: FormatDefinition
): readonly Crumb[] => [
  HOME_CRUMB,
  partLinkOf(part),
  ...chapterLinksOf(section),
  sectionLinkOf(section),
  crumbOf(formatPageTitle(section, formatDefinition)),
];
