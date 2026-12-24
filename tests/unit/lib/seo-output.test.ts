import { flatMap } from "lodash-es";
import { describe, expect, it } from "vitest";
import { FORMAT_SEQUENCE, getSectionFormats, OPENLOGIC_PARTS } from "@/data/catalog";
import { getTopicContentBySlug } from "@/data/topics";
import { WEBSITE_JSON_LINKED_DATA } from "@/lib/seo/json-linked-data";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { formatSeo, partSeo, sectionSeo } from "@/lib/seo/route-seo";
import { absoluteUrl, markdownPathFor, openGraphImageFor } from "@/lib/seo/urls";
import { fingerprint } from "./fingerprint";
import type { ChapterNode, FormatDefinition, PartNode, SectionNode } from "@/data/catalog/types";

interface CreateTopicPageInput {
  part: PartNode;
  section: SectionNode;
}

const isLive = ({ status }: SectionNode) => status === "live";
const readLiveSections = ({ sections }: ChapterNode) => sections.filter(isLive);
const createLiveSection = (part: PartNode) => {
  const createPartSection = (section: SectionNode) => ({
    part,
    section,
  });
  return flatMap(part.chapters, readLiveSections).map(createPartSection);
};

const liveSections = flatMap(OPENLOGIC_PARTS, createLiveSection);
const [firstLive] = liveSections;

const isFaq = ({ slug }: FormatDefinition) => slug === "faq";
const faqFormat = FORMAT_SEQUENCE.find(isFaq)!;
const topicOf = (slug: string) => getTopicContentBySlug(slug);

const createTopicPage = ({ part, section }: CreateTopicPageInput) => sectionSeo(part, section, topicOf(section.slug));
const createFormatPages = ({ part, section }: CreateTopicPageInput) => {
  const formatSeoFormatDefinition = (formatDefinition: FormatDefinition) =>
    formatSeo(part, section, formatDefinition, topicOf(section.slug));
  return getSectionFormats(section).map(formatSeoFormatDefinition);
};

describe("search metadata and structured data", () => {
  it("builds URLs and image paths", () => {
    expect([
      absoluteUrl("/a/b/"),
      markdownPathFor("/a/b/"),
      markdownPathFor("/a/b"),
      openGraphImageFor(),
    ]).toMatchSnapshot();
  });

  it("describes the home page and a plain article page", () => {
    const homePage = { title: "Logika", description: "D", path: "/", absoluteTitle: true };
    const articlePage = {
      title: "T",
      description: "D",
      path: "/x/",
      imageKey: "k",
      type: "article",
      markdownPath: "/x/index.md",
    } as const;
    expect([buildPageMetadata(homePage), buildPageMetadata(articlePage), WEBSITE_JSON_LINKED_DATA]).toMatchSnapshot();
  });

  it("describes a part, a topic and its FAQ page in full", () => {
    const { part, section } = firstLive;
    const topic = topicOf(section.slug);
    const samples = [partSeo(part), sectionSeo(part, section, topic), formatSeo(part, section, faqFormat, topic)];
    expect(samples).toMatchSnapshot();
  });

  it("keeps every part, topic and format page unchanged", () => {
    const partPages = OPENLOGIC_PARTS.map(partSeo);
    const topicPages = liveSections.map(createTopicPage);
    const formatPages = liveSections.flatMap(createFormatPages);
    const pageCounts = [partPages.length, topicPages.length, formatPages.length];
    const digests = [fingerprint(partPages), fingerprint(topicPages), fingerprint(formatPages)];
    expect({ pageCounts, digests }).toMatchSnapshot();
  });
});
