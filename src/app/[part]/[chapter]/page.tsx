import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { filter, flatMap, map } from "lodash-es";
import { PageFrame } from "@/components/PageFrame";
import { PageMain } from "@/components/ui/PageMain";
import { ChapterProgressPanel } from "@/components/chapter/ChapterProgressPanel";
import { JsonLinkedData } from "@/components/seo/JsonLinkedData";
import { container, heading } from "@/components/ui/recipes";
import { OPENLOGIC_PARTS, getChapterBySlugs } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { chapterSeo } from "@/lib/seo/chapter-seo";
import { ChapterSections } from "../chapter-panel-parts";
import { ChapterCrumbs, ChapterHero } from "./chapter-page-parts";
import type { ChapterNode, PartNode } from "@/data/catalog/types";

interface ChapterRouteProps {
  readonly params: Promise<{ part: string; chapter: string }>;
}

const { topicsHeading } = pagesCopy.chapter;
const CLASS_NAMES = {
  main: container({ width: "6xl", pad: "toc", className: "flex-1 space-y-10" }),
  topics: "space-y-5",
  topicsHeading: heading({ level: "2xl" }),
} as const;

const isLivePart = ({ status }: PartNode) => status === "live";
const isLiveChapter = ({ status }: ChapterNode) => status === "live";

/** Only published chapters of published parts get a page. */
const listChapterParameters = ({ slug: part, chapters }: PartNode) => {
  const createChapterParameters = ({ slug: chapter }: ChapterNode) => ({ part, chapter });
  return map(filter(chapters, isLiveChapter), createChapterParameters);
};

export function generateStaticParams() {
  return flatMap(filter(OPENLOGIC_PARTS, isLivePart), listChapterParameters);
}

export async function generateMetadata({ params }: ChapterRouteProps): Promise<Metadata> {
  const { part: partSlug, chapter: chapterSlug } = await params;
  const found = getChapterBySlugs(partSlug, chapterSlug);
  return found ? chapterSeo(found).metadata : {};
}

interface ChapterTopicsProps {
  readonly children: React.ReactNode;
}

/** The chapter's topics, under their heading. */
const ChapterTopics = ({ children }: ChapterTopicsProps) => (
  <section className={CLASS_NAMES.topics}>
    <h2 className={CLASS_NAMES.topicsHeading}>{topicsHeading}</h2>
    {children}
  </section>
);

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
      <PageMain className={CLASS_NAMES.main}>
        <ChapterCrumbs part={part} chapter={chapter} />
        <ChapterHero part={part} chapter={chapter} chapterNumber={chapterNumber} />
        <ChapterProgressPanel chapter={chapter} />
        <ChapterTopics>
          <ChapterSections chapter={chapter} fallbackImage={fallbackImage} />
        </ChapterTopics>
      </PageMain>
    </PageFrame>
  );
}
