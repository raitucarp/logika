import { flatMap } from "lodash-es";
import { describe, expect, it } from "vitest";
import { FORMAT_SEQUENCE, OPENLOGIC_PARTS } from "@/data/catalog";
import { getTopicContentBySlug } from "@/data/topics";
import { WEBSITE_JSON_LD } from "@/lib/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { formatSeo, partSeo, sectionSeo } from "@/lib/seo/route-seo";
import { absoluteUrl, markdownPathFor, ogImageFor } from "@/lib/seo/urls";
import { fingerprint } from "./fingerprint";

const liveSections = flatMap(OPENLOGIC_PARTS, (part) =>
  flatMap(part.chapters, ({ sections }) => sections.filter(({ status }) => status === "live")).map((section) => ({
    part,
    section,
  }))
);
const [firstLive] = liveSections;
const faqFormat = FORMAT_SEQUENCE.find(({ slug }) => slug === "faq")!;
const topicOf = (slug: string) => getTopicContentBySlug(slug);

describe("search metadata and structured data", () => {
  it("builds URLs and image paths", () => {
    expect([absoluteUrl("/a/b/"), markdownPathFor("/a/b/"), markdownPathFor("/a/b"), ogImageFor()]).toMatchSnapshot();
  });

  it("describes the home page and a plain article page", () => {
    const homePage = { title: "Logika", description: "D", path: "/", absoluteTitle: true };
    const articlePage = { title: "T", description: "D", path: "/x/", imageKey: "k", type: "article", markdownPath: "/x/index.md" } as const;
    expect([buildPageMetadata(homePage), buildPageMetadata(articlePage), WEBSITE_JSON_LD]).toMatchSnapshot();
  });

  it("describes a part, a topic and its FAQ page in full", () => {
    const { part, section } = firstLive;
    const topic = topicOf(section.slug);
    const samples = [partSeo(part), sectionSeo(part, section, topic), formatSeo(part, section, faqFormat, topic)];
    expect(samples).toMatchSnapshot();
  });

  it("keeps every part, topic and format page unchanged", () => {
    const partPages = OPENLOGIC_PARTS.map(partSeo);
    const topicPages = liveSections.map(({ part, section }) => sectionSeo(part, section, topicOf(section.slug)));
    const formatPages = liveSections.flatMap(({ part, section }) =>
      FORMAT_SEQUENCE.map((formatDefinition) => formatSeo(part, section, formatDefinition, topicOf(section.slug)))
    );
    const pageCounts = [partPages.length, topicPages.length, formatPages.length];
    const digests = [fingerprint(partPages), fingerprint(topicPages), fingerprint(formatPages)];
    expect({ pageCounts, digests }).toMatchSnapshot();
  });
});
