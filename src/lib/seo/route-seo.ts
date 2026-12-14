import type { Metadata } from "next";
import type { FormatDefinition, PartNode, SectionNode } from "@/data/catalog/types";
import type { TopicContent } from "@/data/topic-schema";
import { FORMAT_SEQUENCE, getSectionUrl } from "@/data/catalog";
import navCopy from "@/data/copy/navigation.json";
import seoCopy from "@/data/copy/seo.json";
import { buildPageMetadata } from "./page-metadata";
import { breadcrumbJsonLd, faqJsonLd, learningResourceJsonLd, type Crumb } from "./json-ld";
import { markdownPathFor } from "./urls";

/** Canonical paths always end with "/" because the export uses trailingSlash. */
const slashed = (path: string) => (path.endsWith("/") ? path : `${path}/`);
const home: Crumb = { name: navCopy.sectionPage.breadcrumbHome, path: "/" };
const partPath = (part: PartNode) => `/${part.slug}/`;

/**
 * Search titles and descriptions say what a page teaches, in plain words; how it is
 * presented (a story, a game) comes second. Pages without their own copy fall back to the catalog.
 */
const seoPages = seoCopy.pages;
const partCopy = (part: PartNode) => (seoPages.parts as Record<string, { title: string; description: string }>)[part.slug];
const sectionDescription = (section: SectionNode) =>
  (seoPages.sections as Record<string, string>)[section.slug] ?? section.summary;
const formatCopy = (fmt: FormatDefinition) =>
  (seoPages.formats as Record<string, { label: string; note: string }>)[fmt.slug] ?? { label: fmt.title, note: fmt.description };

export function partSeo(part: PartNode): { metadata: Metadata; jsonLd: object[] } {
  return {
    metadata: buildPageMetadata({
      title: partCopy(part)?.title ?? part.title,
      description: partCopy(part)?.description ?? part.description,
      path: partPath(part),
      imageKey: part.slug,
      imageAlt: part.realmName,
    }),
    jsonLd: [breadcrumbJsonLd([home, { name: part.title }])],
  };
}

/** Shown title plus the textbook term in brackets, so searches for the term still find the page. */
const searchTitle = (section: SectionNode) =>
  section.formalTitle ? `${section.title} (${section.formalTitle})` : section.title;

export function sectionSeo(part: PartNode, section: SectionNode, topic?: TopicContent) {
  const path = slashed(getSectionUrl(section));
  const description = sectionDescription(section);
  const metadata = buildPageMetadata({
    title: `${searchTitle(section)}${seoPages.sectionTitleSuffix}`,
    description,
    path,
    imageKey: section.slug,
    imageAlt: section.title,
    markdownPath: topic ? markdownPathFor(path) : undefined,
  });
  const jsonLd = [
    breadcrumbJsonLd([home, { name: part.title, path: partPath(part) }, { name: section.title }]),
    learningResourceJsonLd({
      name: section.title,
      description,
      path,
      imageKey: section.slug,
      teaches: topic?.concepts.map((c) => c.label),
      isPartOf: { name: part.title, path: partPath(part) },
      hasPart: FORMAT_SEQUENCE.map((f) => ({ name: formatCopy(f).label, path: slashed(getSectionUrl(section, f.slug)) })),
      sourceUrl: topic?.githubUrl,
    }),
  ];
  return { metadata, jsonLd };
}

export function formatSeo(part: PartNode, section: SectionNode, fmt: FormatDefinition, topic?: TopicContent) {
  const path = slashed(getSectionUrl(section, fmt.slug));
  const sectionPath = slashed(getSectionUrl(section));
  const { label, note } = formatCopy(fmt);
  const title = `${searchTitle(section)}${seoPages.formatTitleSeparator}${label}`;
  const description = `${sectionDescription(section)} ${note}`;
  const metadata = buildPageMetadata({
    title,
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
      { name: label },
    ]),
    learningResourceJsonLd({
      name: title,
      description,
      path,
      imageKey: section.slug,
      resourceType: label,
      teaches: topic?.concepts.map((c) => c.label),
      isPartOf: { name: section.title, path: sectionPath },
      sourceUrl: topic?.githubUrl,
    }),
    ...(fmt.slug === "faq" && topic ? [faqJsonLd(topic.faq.items)] : []),
  ];
  return { metadata, jsonLd };
}
