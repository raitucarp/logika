import type { Metadata } from "next";
import type { FormatDefinition, PartNode, SectionNode } from "@/data/catalog/types";
import type { TopicContent } from "@/data/topic-schema";
import { FORMAT_SEQUENCE, getSectionUrl } from "@/data/catalog";
import seoCopy from "@/data/copy/seo.json";
import { buildPageMetadata, type PageType } from "./page-metadata";
import { breadcrumbJsonLinkedData, faqJsonLinkedData, learningResourceJsonLinkedData } from "./json-linked-data";
import {
  HOME_CRUMB,
  crumbOf,
  formatCopy,
  pageLinkOf,
  partCopy,
  partPath,
  searchTitle,
  sectionDescription,
  slashed,
} from "./route-seo-copy";
import { markdownPathFor } from "./urls";
import type { TexConceptItem } from "@/components/footnote/ConceptCard";

export interface RouteSeo {
  readonly metadata: Metadata;
  readonly jsonLinkedData: object[];
}

const { sectionTitleSuffix, formatTitleSeparator } = seoCopy.pages;
const FAQ_FORMAT_SLUG = "faq";

const readLabel = ({ label }: TexConceptItem) => label;

const conceptLabelsOf = (topic: TopicContent | undefined) => topic?.concepts.map(readLabel);

const formatLinkOf = (section: SectionNode) => (formatDefinition: FormatDefinition) => {
  const { slug } = formatDefinition;
  const { label } = formatCopy(formatDefinition);
  const formatUrl = getSectionUrl(section, slug);
  const formatPath = slashed(formatUrl);
  return pageLinkOf(label, formatPath);
};

export function partSeo(part: PartNode): RouteSeo {
  const { slug, title: partTitle, description: partDescription, realmName } = part;
  const ownCopy = partCopy(part);
  const title = ownCopy?.title ?? partTitle;
  const description = ownCopy?.description ?? partDescription;
  const path = partPath(part);
  const imageKey = slug;
  const imageAlt = realmName;
  const pageMetadataInput = { title, description, path, imageKey, imageAlt };
  const metadata = buildPageMetadata(pageMetadataInput);
  const partCrumb = crumbOf(partTitle);
  const crumbs = [HOME_CRUMB, partCrumb];
  const breadcrumbLinkedData = breadcrumbJsonLinkedData(crumbs);
  const jsonLinkedData = [breadcrumbLinkedData];
  return { metadata, jsonLinkedData };
}

const partLinkOf = (part: PartNode) => {
  const { title } = part;
  const path = partPath(part);
  return pageLinkOf(title, path);
};

export function sectionSeo(part: PartNode, section: SectionNode, topic?: TopicContent): RouteSeo {
  const { slug, title: sectionTitle } = section;
  const sectionUrl = getSectionUrl(section);
  const path = slashed(sectionUrl);
  const description = sectionDescription(section);
  const title = `${searchTitle(section)}${sectionTitleSuffix}`;
  const imageKey = slug;
  const imageAlt = sectionTitle;
  const markdownPath = topic ? markdownPathFor(path) : undefined;
  const pageMetadataInput = { title, description, path, imageKey, imageAlt, markdownPath };
  const metadata = buildPageMetadata(pageMetadataInput);
  const partLink = partLinkOf(part);
  const sectionCrumb = crumbOf(sectionTitle);
  const crumbs = [HOME_CRUMB, partLink, sectionCrumb];
  const name = sectionTitle;
  const teaches = conceptLabelsOf(topic);
  const isPartOf = partLink;
  const hasPart = FORMAT_SEQUENCE.map(formatLinkOf(section));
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
  const title = `${searchTitle(section)}${formatTitleSeparator}${label}`;
  const description = `${sectionDescription(section)} ${note}`;
  const imageKey = sectionSlug;
  const imageAlt = sectionTitle;
  const type: PageType = "article";
  const markdownPath = topic ? markdownPathFor(sectionPath) : undefined;
  const pageMetadataInput = { title, description, path, imageKey, imageAlt, type, markdownPath };
  const metadata = buildPageMetadata(pageMetadataInput);
  const partLink = partLinkOf(part);
  const sectionLink = pageLinkOf(sectionTitle, sectionPath);
  const formatCrumb = crumbOf(label);
  const crumbs = [HOME_CRUMB, partLink, sectionLink, formatCrumb];
  const name = title;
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
