import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageFrame } from "@/components/PageFrame";
import { TopicTocGrid } from "@/components/TopicTocGrid";
import { container } from "@/components/ui/recipes";
import { getLiveSections, getSectionBySlugs } from "@/data/catalog";
import { getTopicContentBySlug } from "@/data/topics";
import { JsonLd } from "@/components/seo/JsonLd";
import { sectionSeo } from "@/lib/seo/route-seo";
import { TopicCrumbs, TopicHero } from "./topic-page-parts";

interface SectionRouteProps {
  readonly params: Promise<{ part: string; chapter: string; section: string }>;
}

const MAIN_CLASS_NAME = container({ pad: "toc", className: "flex-1 space-y-10" });

export function generateStaticParams() {
  return getLiveSections().map(({ partSlug: part, chapterSlug: chapter, slug: section }) => ({ part, chapter, section }));
}

export async function generateMetadata({ params }: SectionRouteProps): Promise<Metadata> {
  const { part: partSlug, chapter: chapterSlug, section: sectionSlug } = await params;
  const found = getSectionBySlugs(partSlug, chapterSlug, sectionSlug);
  if (!found) return {};
  const { part, section } = found;
  const topic = getTopicContentBySlug(sectionSlug);
  return sectionSeo(part, section, topic).metadata;
}

export default async function SectionTocPage({ params }: SectionRouteProps) {
  const { part: partSlug, chapter: chapterSlug, section: sectionSlug } = await params;
  const found = getSectionBySlugs(partSlug, chapterSlug, sectionSlug);
  if (!found) notFound();

  const { part, chapter, section } = found;
  const topic = getTopicContentBySlug(section.slug);
  const { jsonLd } = sectionSeo(part, section, topic);

  return (
    <PageFrame currentSectionId={section.id}>
      <JsonLd data={jsonLd} />

      <main className={MAIN_CLASS_NAME}>
        <TopicCrumbs part={part} chapter={chapter} section={section} />
        <TopicHero chapter={chapter} section={section} />
        <TopicTocGrid section={section} />
      </main>
    </PageFrame>
  );
}
