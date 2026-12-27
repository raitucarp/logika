import { filter, flatMap, get, map, replace, size, uniq } from "lodash-es";
import type { MetadataRoute } from "next";
import { describe, expect, it } from "vitest";
import manifest from "@/app/manifest";
import sitemap from "@/app/sitemap";
import { getChapterBySlugs, getLiveSections, getPartBySlug, getSectionFormats, OPENLOGIC_PARTS } from "@/data/catalog";
import type { ChapterNode, FormatDefinition, PartNode, SectionNode } from "@/data/catalog/types";
import siteCopy from "@/data/copy/site.json";
import { getTopicContentBySlug } from "@/data/topics";
import { chapterSeo } from "@/lib/seo/chapter-seo";
import { formatSeo, partSeo, sectionSeo, type RouteSeo } from "@/lib/seo/route-seo";
import { clampDescription, fittingTitle } from "@/lib/seo/search-snippet";

const TITLE_LIMIT = 60;
const DESCRIPTION_MINIMUM = 70;
const DESCRIPTION_LIMIT = 160;
const TITLE_PLACEHOLDER = "%s";

type SitemapEntry = MetadataRoute.Sitemap[number];

const isLivePart = ({ status }: PartNode) => status === "live";
const isLiveChapter = ({ status }: ChapterNode) => status === "live";
const partOf = (section: SectionNode) => getPartBySlug(section.partSlug)!;
const topicOf = (section: SectionNode) => getTopicContentBySlug(section.slug);

const LIVE_PARTS = filter(OPENLOGIC_PARTS, isLivePart);
const LIVE_SECTIONS = getLiveSections();

const chapterPagesOf = (part: PartNode) => {
  const chapterPageOf = (chapter: ChapterNode) => chapterSeo(getChapterBySlugs(part.slug, chapter.slug)!);
  return map(filter(part.chapters, isLiveChapter), chapterPageOf);
};
const topicPageOf = (section: SectionNode) => sectionSeo(partOf(section), section, topicOf(section));
const formatPagesOf = (section: SectionNode) => {
  const formatPageOf = (formatDefinition: FormatDefinition) =>
    formatSeo(partOf(section), section, formatDefinition, topicOf(section));
  return map(getSectionFormats(section), formatPageOf);
};

const PAGES: readonly RouteSeo[] = [
  ...map(LIVE_PARTS, partSeo),
  ...flatMap(LIVE_PARTS, chapterPagesOf),
  ...map(LIVE_SECTIONS, topicPageOf),
  ...flatMap(LIVE_SECTIONS, formatPagesOf),
];

const shownTitleOf = ({ metadata }: RouteSeo) =>
  replace(siteCopy.titleTemplate, TITLE_PLACEHOLDER, String(metadata.title));
const descriptionOf = ({ metadata }: RouteSeo) => String(metadata.description);
const isTooLong = (title: string) => size(title) > TITLE_LIMIT;
const isOutOfBounds = (description: string) =>
  size(description) < DESCRIPTION_MINIMUM || size(description) > DESCRIPTION_LIMIT;
const readType = (entry: object) => get(entry, "@type");
const typesOf = ({ jsonLinkedData }: RouteSeo) => map(jsonLinkedData, readType);
const readUrl = ({ url }: SitemapEntry) => url;
const hasLastModified = ({ lastModified }: SitemapEntry) => lastModified !== undefined;

describe("search titles and descriptions", () => {
  it("keeps every search title within 60 characters, template included", () => {
    expect(filter(map(PAGES, shownTitleOf), isTooLong)).toEqual([]);
  });

  it("gives no two pages the same search title", () => {
    const titles = map(PAGES, shownTitleOf);
    expect(size(uniq(titles))).toBe(size(titles));
  });

  it("keeps every description between 70 and 160 characters", () => {
    expect(filter(map(PAGES, descriptionOf), isOutOfBounds)).toEqual([]);
  });

  it("prefers the full title and falls back to the first alternative that fits", () => {
    expect(fittingTitle("Pendek", ["Lain"])).toBe("Pendek");
    const longTitle = "Judul yang sangat panjang sekali sampai melewati batas hasil pencarian";
    expect(fittingTitle(longTitle, [`${longTitle} lagi`, "Istilah"])).toBe("Istilah");
    expect(fittingTitle(longTitle, [`${longTitle} lagi`])).toBe(longTitle);
  });

  it("cuts long descriptions at a word and marks the cut", () => {
    expect(clampDescription("Pendek saja.")).toBe("Pendek saja.");
    const words = "himpunan, ".repeat(30);
    const clamped = clampDescription(words);
    expect(size(clamped)).toBeLessThanOrEqual(155);
    expect(clamped).toMatch(/himpunan…$/);
  });
});

describe("structured data of hub pages", () => {
  it("describes a part as a course and a chapter as a learning resource", () => {
    const [part] = LIVE_PARTS;
    const [chapterPage] = chapterPagesOf(part);
    expect(typesOf(partSeo(part))).toEqual(["BreadcrumbList", "Course"]);
    expect(typesOf(chapterPage)).toEqual(["BreadcrumbList", "LearningResource"]);
  });

  it("places a topic under its chapter, as its breadcrumb does", () => {
    const [section] = LIVE_SECTIONS;
    const { chapter } = getChapterBySlugs(section.partSlug, section.chapterSlug)!;
    const [, learningResource] = topicPageOf(section).jsonLinkedData;
    expect(get(learningResource, ["isPartOf", "name"])).toBe(chapter.title);
  });
});

describe("sitemap and manifest", () => {
  it("leaves out the personal progress page and the build-time stamp", () => {
    const entries = sitemap();
    expect(map(entries, readUrl)).not.toContain(`${siteCopy.baseUrl}/profil/`);
    expect(filter(entries, hasLastModified)).toEqual([]);
  });

  it("matches the light default theme and names its scope", () => {
    const { theme_color: themeColor, id, scope } = manifest();
    expect({ themeColor, id, scope }).toEqual({ themeColor: siteCopy.themeColors.light, id: "/", scope: "/" });
  });
});
