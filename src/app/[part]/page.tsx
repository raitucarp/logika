import { filter, map } from "lodash-es";
import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageFrame } from "@/components/PageFrame";
import { PageMain } from "@/components/ui/PageMain";
import { OPENLOGIC_PARTS, getPartBySlug } from "@/data/catalog";
import { container } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import { JsonLinkedData } from "@/components/seo/JsonLinkedData";
import { partSeo } from "@/lib/seo/route-seo";
import { ChapterPanel } from "./chapter-panel-parts";
import { PartHero } from "./part-hub-parts";
import type { ChapterNode, PartNode } from "@/data/catalog/types";

interface PartRouteProps {
  readonly params: Promise<{ part: string }>;
}

const MAIN_CLASS_NAME = container({ width: "6xl", pad: "toc", className: "flex-1 space-y-10" });
const CHAPTERS_CLASS_NAME = "space-y-8";

const isLive = ({ status }: PartNode) => status === "live";
const createPartParameters = ({ slug }: PartNode) => ({ part: slug });

export function generateStaticParams() {
  return map(filter(OPENLOGIC_PARTS, isLive), createPartParameters);
}

export async function generateMetadata({ params }: PartRouteProps): Promise<Metadata> {
  const { part: partSlug } = await params;
  const part = getPartBySlug(partSlug);
  return part ? partSeo(part).metadata : {};
}

interface ChapterStackProps {
  readonly children: React.ReactNode;
}

/** The part's chapters, one panel under another. */
const ChapterStack = ({ children }: ChapterStackProps) => <div className={CHAPTERS_CLASS_NAME}>{children}</div>;

export default async function PartHubPage({ params }: PartRouteProps) {
  const { part: partSlug } = await params;
  const part = getPartBySlug(partSlug);
  if (!part) notFound();

  const fallbackImage = part.heroImage || pagesCopy.part.fallbackImage;
  const { jsonLinkedData } = partSeo(part);
  const renderChapterPanel = (chapter: ChapterNode, chapterIndex: number) => {
    const chapterNumber = chapterIndex + 1;
    return (
      <ChapterPanel key={chapter.id} chapter={chapter} chapterNumber={chapterNumber} fallbackImage={fallbackImage} />
    );
  };
  const chapterPanels = map(part.chapters, renderChapterPanel);

  return (
    <PageFrame>
      <JsonLinkedData data={jsonLinkedData} />
      <PageMain className={MAIN_CLASS_NAME}>
        <PartHero part={part} />
        <ChapterStack>{chapterPanels}</ChapterStack>
      </PageMain>
    </PageFrame>
  );
}
