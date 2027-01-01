import { readFileSync } from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { filter, map } from "lodash-es";
import { describe, expect, it, vi } from "vitest";
import type { ChapterNode, FormatSlug, PartNode, SectionNode } from "@/data/catalog";
import { OPENLOGIC_PARTS, getSectionBySlugs } from "@/data/catalog";
import {
  createPreviewLookup,
  isChapterPreview,
  isPartPreview,
  isSectionPreview,
  previewStandInOf,
  topicSlugOfPicture,
} from "@/data/section-preview";
import { getTopicContentBySlug } from "@/data/topics";
import { FormatRenderer } from "@/components/formats/FormatRenderer";
import { SectionCard } from "@/components/part/SectionCard";
import { TopicImage } from "@/components/preview/TopicImage";
import { TopicPreviewMarks } from "@/components/preview/PreviewMarks";
import { TopicTableOfContentsGrid } from "@/components/TopicTableOfContentsGrid";
import { TopicHero } from "@/app/[part]/[chapter]/[section]/topic-page-parts";
import previewCopy from "@/data/copy/preview.json";

/** This topic is made a preview here on top of the catalogue's own: its pictures exist, but none may be asked. */
const PREVIEW_PART = "logika-proposisional";
const PREVIEW_CHAPTER = "sintaks-dan-semantik";
const PREVIEW_TOPIC = "bahasa-proposisi";
const PAINTED_TOPIC = "ekstensionalitas";

vi.mock("@/data/catalog/parts.json", async (importOriginal) => {
  const { default: parts } = await importOriginal<{ default: PartNode[] }>();
  const markSection = (section: SectionNode): SectionNode =>
    section.slug === "bahasa-proposisi" ? { ...section, pendingImages: true } : section;
  const markChapter = (chapter: ChapterNode): ChapterNode => ({
    ...chapter,
    sections: chapter.sections.map(markSection),
  });
  const markPart = (part: PartNode): PartNode => ({ ...part, chapters: part.chapters.map(markChapter) });
  return { default: parts.map(markPart) };
});

const PREVIEW_FOLDER = `/images/${PREVIEW_TOPIC}/`;
const PICTURED_FORMATS: readonly FormatSlug[] = ["landing", "cerpen", "fabel", "puisi", "lagu", "imajinasi"];
const found = getSectionBySlugs(PREVIEW_PART, PREVIEW_CHAPTER, PREVIEW_TOPIC);
const topic = getTopicContentBySlug(PREVIEW_TOPIC);
const partHero = found?.part.heroImage ?? "";

const renderFormat = (slug: FormatSlug) =>
  topic ? renderToStaticMarkup(<FormatRenderer slug={slug} topic={topic} chapterSlug={PREVIEW_CHAPTER} />) : "";
const asksForPreviewPicture = (html: string) => html.includes(PREVIEW_FOLDER);

describe("a topic published as a preview", () => {
  it("is found by its slug, and marks its chapter and part", () => {
    expect(found).toBeDefined();
    const section = found?.section;
    expect(section && isSectionPreview(section)).toBe(true);
    expect(found && isChapterPreview(found.chapter)).toBe(true);
    expect(found && isPartPreview(found.part)).toBe(true);
    expect(topicSlugOfPicture(`${PREVIEW_FOLDER}hero.webp`)).toBe(PREVIEW_TOPIC);
    expect(topicSlugOfPicture("/og/site.jpg")).toBeUndefined();
  });

  it("shows its part's hero in place of its pictures, and leaves every other picture alone", () => {
    expect(previewStandInOf(`${PREVIEW_FOLDER}fabel-1.webp`)).toBe(partHero);
    expect(previewStandInOf(`/images/${PAINTED_TOPIC}/hero.webp`)).toBeUndefined();
    expect(previewStandInOf("/images/ornaments/faq-compass.webp")).toBeUndefined();
    expect(previewStandInOf()).toBeUndefined();
    const emptyLookup = createPreviewLookup([]);
    expect(emptyLookup.previewStandInOf(`${PREVIEW_FOLDER}hero.webp`)).toBeUndefined();
    expect(emptyLookup.isTopicSlugPreview(PREVIEW_TOPIC)).toBe(false);
  });

  it("draws a paper frame saying the illustration is coming, never an image of the topic", () => {
    const pendingSource = `${PREVIEW_FOLDER}hero.webp`;
    const pending = renderToStaticMarkup(<TopicImage source={pendingSource} fallbackAlt={PREVIEW_TOPIC} />);
    expect(asksForPreviewPicture(pending)).toBe(false);
    expect(pending).toContain(partHero);
    expect(pending).toContain(previewCopy.pendingIllustration);
    const paintedSource = `/images/${PAINTED_TOPIC}/hero.webp`;
    const painted = renderToStaticMarkup(<TopicImage source={paintedSource} fallbackAlt={PAINTED_TOPIC} />);
    expect(painted).toContain(`src="${paintedSource}"`);
  });

  it.each(PICTURED_FORMATS)("asks for no picture of the topic on its %s page", (slug) => {
    const html = renderFormat(slug);
    expect(html.length).toBeGreaterThan(0);
    expect(asksForPreviewPicture(html)).toBe(false);
  });

  it("asks for none on its table of contents, its hero or its card, and keeps the card a link", () => {
    if (!found) throw new Error(`${PREVIEW_TOPIC} is missing from the catalogue`);
    const { chapter, section } = found;
    const page = renderToStaticMarkup(
      <>
        <TopicHero chapter={chapter} section={section} />
        <TopicTableOfContentsGrid section={section} />
      </>
    );
    expect(asksForPreviewPicture(page)).toBe(false);
    const card = renderToStaticMarkup(<SectionCard section={section} fallbackImage={partHero} />);
    expect(asksForPreviewPicture(card)).toBe(false);
    expect(card).toContain(previewCopy.cardBadge);
    expect(card).toContain(`<a href="/${PREVIEW_PART}/${PREVIEW_CHAPTER}/${PREVIEW_TOPIC}/"`);
  });

  it("opens its pages with a thin notice, and no dialog in the page the server sends", () => {
    if (!found) throw new Error(`${PREVIEW_TOPIC} is missing from the catalogue`);
    const marks = renderToStaticMarkup(<TopicPreviewMarks section={found.section} />);
    expect(marks).toContain(previewCopy.notice);
    expect(marks).not.toContain(previewCopy.welcome.body);
  });

  it("is the only preview added here: every other topic keeps what the catalogue says", () => {
    const readSections = ({ sections }: ChapterNode) => sections;
    const readChapters = ({ chapters }: PartNode) => chapters;
    const readSlug = ({ slug }: SectionNode) => slug;
    const previewSlugsOf = (parts: readonly PartNode[]) =>
      map(filter(parts.flatMap(readChapters).flatMap(readSections), isSectionPreview), readSlug);
    const catalogueFile = path.join("src", "data", "catalog", "parts.json");
    const catalogueParts: PartNode[] = JSON.parse(readFileSync(catalogueFile, "utf8"));
    const catalogueSlugs = previewSlugsOf(catalogueParts);
    expect(catalogueSlugs).not.toContain(PREVIEW_TOPIC);
    expect(previewSlugsOf(OPENLOGIC_PARTS).sort()).toEqual([PREVIEW_TOPIC, ...catalogueSlugs].sort());
  });
});
