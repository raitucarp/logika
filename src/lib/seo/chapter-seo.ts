import type { ChapterNode, PartNode } from "@/data/catalog/types";
import { getChapterUrl } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { buildPageMetadata } from "./page-metadata";
import { breadcrumbJsonLinkedData } from "./json-linked-data";
import { HOME_CRUMB, crumbOf, pageLinkOf, partPath, slashed } from "./route-seo-copy";
import type { RouteSeo } from "./route-seo";

const { chapterPrefix } = pagesCopy.chapter;

interface ChapterSeoInput {
  readonly part: PartNode;
  readonly chapter: ChapterNode;
  readonly chapterNumber: number;
}

/** Search title, description, share card and breadcrumb of a chapter page. */
export function chapterSeo({ part, chapter, chapterNumber }: ChapterSeoInput): RouteSeo {
  const { slug: partSlug, title: partTitle, realmName } = part;
  const { title: chapterTitle, description } = chapter;
  const title = `${chapterTitle}: ${chapterPrefix} ${chapterNumber} ${partTitle}`;
  const path = slashed(getChapterUrl(chapter));
  const pageMetadataInput = { title, description, path, imageKey: partSlug, imageAlt: realmName };
  const metadata = buildPageMetadata(pageMetadataInput);
  const partLink = pageLinkOf(partTitle, partPath(part));
  const crumbs = [HOME_CRUMB, partLink, crumbOf(chapterTitle)];
  const jsonLinkedData = [breadcrumbJsonLinkedData(crumbs)];
  return { metadata, jsonLinkedData };
}
