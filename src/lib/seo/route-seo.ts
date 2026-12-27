import { filter, map } from "lodash-es";
import type { Metadata } from "next";
import type { ChapterNode, FormatDefinition, PartNode, SectionNode } from "@/data/catalog/types";
import type { TopicContent } from "@/data/topic-schema";
import { getSectionFormats, getSectionUrl } from "@/data/catalog";
import { buildPageMetadata, type PageType } from "./page-metadata";
import { breadcrumbJsonLinkedData, faqJsonLinkedData, learningResourceJsonLinkedData } from "./json-linked-data";
import { courseJsonLinkedData } from "./course-json-linked-data";
import { chapterLinkOf, formatCrumbs, partCrumbs, sectionCrumbs, sectionParentLinkOf } from "./page-crumbs";
import {
  formatCopy,
  formatTitles,
  pageLinkOf,
  partCopy,
  partPath,
  sectionDescription,
  sectionTitles,
  slashed,
} from "./route-seo-copy";
import { clampDescription } from "./search-snippet";
import { markdownPathFor } from "./urls";
import type { TexConceptItem } from "@/components/footnote/ConceptCard";

export interface RouteSeo {
  readonly metadata: Metadata;
  readonly jsonLinkedData: object[];
}

const FAQ_FORMAT_SLUG = "faq";

const readLabel = ({ label }: TexConceptItem) => label;

const conceptLabelsOf = (topic: TopicContent | undefined) => map(topic?.concepts, readLabel);

const isLiveChapter = ({ status }: ChapterNode) => status === "live";

const formatLinkOf = (section: SectionNode) => (formatDefinition: FormatDefinition) => {
  const { slug } = formatDefinition;
  const { label } = formatCopy(formatDefinition);
  const formatUrl = getSectionUrl(section, slug);
  const formatPath = slashed(formatUrl);
  return pageLinkOf(label, formatPath);
};

export function partSeo(part: PartNode): RouteSeo {
  const { slug, title: partTitle, description: partDescription, realmName, chapters } = part;
  const ownCopy = partCopy(part);
  const title = ownCopy?.title ?? partTitle;
  const description = clampDescription(ownCopy?.description ?? partDescription);
  const path = partPath(part);
  const imageKey = slug;
  const imageAlt = realmName;
  const pageMetadataInput = { title, description, path, imageKey, imageAlt };
  const metadata = buildPageMetadata(pageMetadataInput);
  const crumbs = partCrumbs(part);
  const hasPart = map(filter(chapters, isLiveChapter), chapterLinkOf);
  const courseInput = { name: partTitle, description, path, imageKey, hasPart };
  const breadcrumbLinkedData = breadcrumbJsonLinkedData(crumbs);
  const courseLinkedData = courseJsonLinkedData(courseInput);
  const jsonLinkedData = [breadcrumbLinkedData, courseLinkedData];
  return { metadata, jsonLinkedData };
}

export function sectionSeo(part: PartNode, section: SectionNode, topic?: TopicContent): RouteSeo {
  const { slug, title: sectionTitle } = section;
  const sectionUrl = getSectionUrl(section);
  const path = slashed(sectionUrl);
  const description = clampDescription(sectionDescription(section));
  const { full: socialTitle, search: title } = sectionTitles(section);
  const imageKey = slug;
  const imageAlt = sectionTitle;
  const markdownPath = topic ? markdownPathFor(path) : undefined;
  const pageMetadataInput = { title, socialTitle, description, path, imageKey, imageAlt, markdownPath };
  const metadata = buildPageMetadata(pageMetadataInput);
  const crumbs = sectionCrumbs(part, section);
  const name = sectionTitle;
  const teaches = conceptLabelsOf(topic);
  const isPartOf = sectionParentLinkOf(part, section);
  const hasPart = map(getSectionFormats(section), formatLinkOf(section));
  const sourceUrl = topic?.githubUrl;
  const learningResourceInput = { name, description, path, imageKey, teaches, isPartOf, hasPart, sourceUrl };
  const breadcrumbLinkedData = breadcrumbJsonLinkedData(crumbs);
  const learningResourceLinkedData = learningResourceJsonLinkedData(learningResourceInput);
  const jsonLinkedData = [breadcrumbLinkedData, learningResourceLinkedData];
  return { metadata, jsonLinkedData };
}

export function formatSeo(
  part: PartNode,
  section: SectionNode,
  formatDefinition: FormatDefinition,
  topic?: TopicContent
): RouteSeo {
  const { slug: sectionSlug, title: sectionTitle } = section;
  const { slug: formatSlug } = formatDefinition;
  const formatUrl = getSectionUrl(section, formatSlug);
  const path = slashed(formatUrl);
  const sectionUrl = getSectionUrl(section);
  const sectionPath = slashed(sectionUrl);
  const { label, note } = formatCopy(formatDefinition);
  const { full: socialTitle, search: title } = formatTitles(section, label);
  // The note leads because it is what tells the formats of one topic apart; the cut then falls on the shared part.
  const description = clampDescription(`${note} ${sectionDescription(section)}`);
  const imageKey = sectionSlug;
  const imageAlt = sectionTitle;
  const type: PageType = "article";
  const markdownPath = topic ? markdownPathFor(sectionPath) : undefined;
  const pageMetadataInput = { title, socialTitle, description, path, imageKey, imageAlt, type, markdownPath };
  const metadata = buildPageMetadata(pageMetadataInput);
  const sectionLink = pageLinkOf(sectionTitle, sectionPath);
  const crumbs = formatCrumbs(part, section, formatDefinition);
  const name = socialTitle;
  const resourceType = label;
  const teaches = conceptLabelsOf(topic);
  const isPartOf = sectionLink;
  const sourceUrl = topic?.githubUrl;
  const learningResourceInput = { name, description, path, imageKey, resourceType, teaches, isPartOf, sourceUrl };
  const isFaqPage = formatSlug === FAQ_FORMAT_SLUG;
  const faqLinkedData = isFaqPage && topic ? [faqJsonLinkedData(topic.faq.items)] : [];
  const breadcrumbLinkedData = breadcrumbJsonLinkedData(crumbs);
  const learningResourceLinkedData = learningResourceJsonLinkedData(learningResourceInput);
  const jsonLinkedData = [breadcrumbLinkedData, learningResourceLinkedData, ...faqLinkedData];
  return { metadata, jsonLinkedData };
}
