import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { flatMap } from "lodash-es";
import { PageFrame } from "@/components/PageFrame";
import { ChapterProgressPanel } from "@/components/chapter/ChapterProgressPanel";
import { JsonLinkedData } from "@/components/seo/JsonLinkedData";
import { container } from "@/components/ui/recipes";
import { OPENLOGIC_PARTS, getChapterBySlugs } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { chapterSeo } from "@/lib/seo/chapter-seo";
import { ChapterSections } from "../part-hub-parts";
import { ChapterCrumbs, ChapterHero } from "./chapter-page-parts";
import type { ChapterNode, PartNode } from "@/data/catalog/types";

interface ChapterRouteProps {
  readonly params: Promise<{ part: string; chapter: string }>;
}

const { topicsHeading } = pagesCopy.chapter;
const CLASS_NAMES = {
  main: container({ width: "6xl", pad: "toc", className: "flex-1 space-y-10" }),
  topics: "space-y-5",
  topicsHeading: "font-display text-2xl font-bold",
} as const;

const isLivePart = ({ status }: PartNode) => status === "live";
const isLiveChapter = ({ status }: ChapterNode) => status === "live";

/** Only published chapters of published parts get a page. */
const listChapterParameters = ({ slug: part, chapters }: PartNode) => {
  const createChapterParameters = ({ slug: chapter }: ChapterNode) => ({ part, chapter });
  return chapters.filter(isLiveChapter).map(createChapterParameters);
};

export function generateStaticParams() {
  return flatMap(OPENLOGIC_PARTS.filter(isLivePart), listChapterParameters);
}

export async function generateMetadata({ params }: ChapterRouteProps): Promise<Metadata> {
  const { part: partSlug, chapter: chapterSlug } = await params;
  const found = getChapterBySlugs(partSlug, chapterSlug);
  return found ? chapterSeo(found).metadata : {};
}

export default async function ChapterPage({ params }: ChapterRouteProps) {
  const { part: partSlug, chapter: chapterSlug } = await params;
  const found = getChapterBySlugs(partSlug, chapterSlug);
  if (!found || !isLiveChapter(found.chapter)) notFound();

  const { part, chapter, chapterNumber } = found;
  const { jsonLinkedData } = chapterSeo(found);
  const fallbackImage = part.heroImage || pagesCopy.part.fallbackImage;

  return (
    <PageFrame>
      <JsonLinkedData data={jsonLinkedData} />
      <main className={CLASS_NAMES.main}>
        <ChapterCrumbs part={part} chapter={chapter} />
        <ChapterHero part={part} chapter={chapter} chapterNumber={chapterNumber} />
        <ChapterProgressPanel chapter={chapter} />
        <section className={CLASS_NAMES.topics}>
          <h2 className={CLASS_NAMES.topicsHeading}>{topicsHeading}</h2>
          <ChapterSections chapter={chapter} fallbackImage={fallbackImage} />
        </section>
      </main>
    </PageFrame>
  );
}
