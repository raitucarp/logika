import { filter, map } from "lodash-es";
import type { ChapterNode, PartNode, SectionNode } from "@/data/catalog/types";
import { getChapterUrl } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { buildPageMetadata } from "./page-metadata";
import { breadcrumbJsonLinkedData, learningResourceJsonLinkedData } from "./json-linked-data";
import { chapterCrumbs, partLinkOf, sectionLinkOf } from "./page-crumbs";
import { slashed } from "./route-seo-copy";
import { fittingTitle } from "./search-snippet";
import type { RouteSeo } from "./route-seo";

const { chapterPrefix } = pagesCopy.chapter;

interface ChapterSeoInput {
  readonly part: PartNode;
  readonly chapter: ChapterNode;
  readonly chapterNumber: number;
}

const isLiveSection = ({ status }: SectionNode) => status === "live";

/** Search title, description, share card, breadcrumb and outline of a chapter page. */
export function chapterSeo({ part, chapter, chapterNumber }: ChapterSeoInput): RouteSeo {
  const { slug: partSlug, title: partTitle, realmName } = part;
  const { title: chapterTitle, description, sections } = chapter;
  const socialTitle = `${chapterTitle}: ${chapterPrefix} ${chapterNumber} ${partTitle}`;
  // Without the chapter number the part's name still fits in search results; the share card keeps both.
  const title = fittingTitle(socialTitle, [`${chapterTitle}: ${partTitle}`, chapterTitle]);
  const path = slashed(getChapterUrl(chapter));
  const imageKey = partSlug;
  const pageMetadataInput = { title, socialTitle, description, path, imageKey, imageAlt: realmName };
  const metadata = buildPageMetadata(pageMetadataInput);
  const crumbs = chapterCrumbs(part, chapter);
  const isPartOf = partLinkOf(part);
  const hasPart = map(filter(sections, isLiveSection), sectionLinkOf);
  const learningResourceInput = { name: chapterTitle, description, path, imageKey, isPartOf, hasPart };
  const jsonLinkedData = [breadcrumbJsonLinkedData(crumbs), learningResourceJsonLinkedData(learningResourceInput)];
  return { metadata, jsonLinkedData };
}
