import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageFrame } from "@/components/PageFrame";
import { TopicTableOfContentsGrid } from "@/components/TopicTableOfContentsGrid";
import { container } from "@/components/ui/recipes";
import { getLiveSections, getSectionBySlugs } from "@/data/catalog";
import { getTopicContentBySlug } from "@/data/topics";
import { JsonLinkedData } from "@/components/seo/JsonLinkedData";
import { sectionSeo } from "@/lib/seo/route-seo";
import { TopicCrumbs, TopicHero } from "./topic-page-parts";
import type { SectionNode } from "@/data/catalog/types";

interface SectionRouteProps {
  readonly params: Promise<{ part: string; chapter: string; section: string }>;
}

const MAIN_CLASS_NAME = container({ pad: "toc", className: "flex-1 space-y-10" });

const createSectionParameters = ({ partSlug: part, chapterSlug: chapter, slug: section }: SectionNode) => ({
  part,
  chapter,
  section,
});

export function generateStaticParams() {
  return getLiveSections().map(createSectionParameters);
}

export async function generateMetadata({ params }: SectionRouteProps): Promise<Metadata> {
  const { part: partSlug, chapter: chapterSlug, section: sectionSlug } = await params;
  const found = getSectionBySlugs(partSlug, chapterSlug, sectionSlug);
  if (!found) return {};
  const { part, section } = found;
  const topic = getTopicContentBySlug(sectionSlug);
  return sectionSeo(part, section, topic).metadata;
}

export default async function SectionTableOfContentsPage({ params }: SectionRouteProps) {
  const { part: partSlug, chapter: chapterSlug, section: sectionSlug } = await params;
  const found = getSectionBySlugs(partSlug, chapterSlug, sectionSlug);
  if (!found) notFound();

  const { part, chapter, section } = found;
  const topic = getTopicContentBySlug(section.slug);
  const { jsonLinkedData } = sectionSeo(part, section, topic);

  return (
    <PageFrame currentSectionId={section.id}>
      <JsonLinkedData data={jsonLinkedData} />

      <main className={MAIN_CLASS_NAME}>
        <TopicCrumbs part={part} chapter={chapter} section={section} />
        <TopicHero chapter={chapter} section={section} />
        <TopicTableOfContentsGrid section={section} />
      </main>
    </PageFrame>
  );
}
