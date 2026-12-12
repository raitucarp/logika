import type { Metadata } from "next";
import type { FormatDefinition, PartNode, SectionNode } from "@/data/catalog/types";
import type { TopicContent } from "@/data/topic-schema";
import { FORMAT_SEQUENCE, getSectionUrl } from "@/data/catalog";
import navCopy from "@/data/copy/navigation.json";
import { buildPageMetadata } from "./page-metadata";
import { breadcrumbJsonLd, faqJsonLd, learningResourceJsonLd, type Crumb } from "./json-ld";
import { markdownPathFor } from "./urls";

/** Canonical paths always end with "/" because the export uses trailingSlash. */
const slashed = (path: string) => (path.endsWith("/") ? path : `${path}/`);
const home: Crumb = { name: navCopy.sectionPage.breadcrumbHome, path: "/" };
const partPath = (part: PartNode) => `/${part.slug}/`;

export function partSeo(part: PartNode): { metadata: Metadata; jsonLd: object[] } {
  return {
    metadata: buildPageMetadata({
      title: part.title,
      description: part.description,
      path: partPath(part),
      imageKey: part.slug,
      imageAlt: part.realmName,
    }),
    jsonLd: [breadcrumbJsonLd([home, { name: part.title }])],
  };
}

export function sectionSeo(part: PartNode, section: SectionNode, topic?: TopicContent) {
  const path = slashed(getSectionUrl(section));
  const metadata = buildPageMetadata({
    title: `${section.title}${navCopy.sectionPage.titleSuffix}`,
    description: section.summary,
    path,
    imageKey: section.slug,
    imageAlt: section.title,
    markdownPath: topic ? markdownPathFor(path) : undefined,
  });
  const jsonLd = [
    breadcrumbJsonLd([home, { name: part.title, path: partPath(part) }, { name: section.title }]),
    learningResourceJsonLd({
      name: section.title,
      description: section.summary,
      path,
      imageKey: section.slug,
      teaches: topic?.concepts.map((c) => c.label),
      isPartOf: { name: part.title, path: partPath(part) },
      hasPart: FORMAT_SEQUENCE.map((f) => ({ name: f.title, path: slashed(getSectionUrl(section, f.slug)) })),
      sourceUrl: topic?.githubUrl,
    }),
  ];
  return { metadata, jsonLd };
}

export function formatSeo(part: PartNode, section: SectionNode, fmt: FormatDefinition, topic?: TopicContent) {
  const path = slashed(getSectionUrl(section, fmt.slug));
  const sectionPath = slashed(getSectionUrl(section));
  const description = `${fmt.description}${navCopy.formatPage.descriptionTopicPrefix}${section.title}.`;
  const metadata = buildPageMetadata({
    title: `${section.title} — ${fmt.title}`,
    description,
    path,
    imageKey: section.slug,
    imageAlt: section.title,
    type: "article",
    markdownPath: topic ? markdownPathFor(sectionPath) : undefined,
  });
  const jsonLd: object[] = [
    breadcrumbJsonLd([
      home,
      { name: part.title, path: partPath(part) },
      { name: section.title, path: sectionPath },
      { name: fmt.title },
    ]),
    learningResourceJsonLd({
      name: `${section.title} — ${fmt.title}`,
      description,
      path,
      imageKey: section.slug,
      resourceType: fmt.title,
      teaches: topic?.concepts.map((c) => c.label),
      isPartOf: { name: section.title, path: sectionPath },
      sourceUrl: topic?.githubUrl,
    }),
    ...(fmt.slug === "faq" && topic ? [faqJsonLd(topic.faq.items)] : []),
  ];
  return { metadata, jsonLd };
}
