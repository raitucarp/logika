import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { flatMap } from "lodash-es";
import { PageFrame } from "@/components/PageFrame";
import { ConceptFootnote } from "@/components/ConceptFootnote";
import { FormatRenderer } from "@/components/formats/FormatRenderer";
import {
  FORMAT_SEQUENCE,
  getFormatBySlug,
  getLiveSections,
  getSectionBySlugs,
} from "@/data/catalog";
import { getTopicContentBySlug } from "@/data/topics";
import { JsonLd } from "@/components/seo/JsonLd";
import { formatSeo } from "@/lib/seo/route-seo";
import { FormatBar } from "./format-bar";

const MAIN_CLASS_NAME = "flex-1";

interface FormatRouteProps {
  readonly params: Promise<{ part: string; chapter: string; section: string; format: string }>;
}

export function generateStaticParams() {
  return flatMap(getLiveSections(), ({ partSlug: part, chapterSlug: chapter, slug: section }) =>
    FORMAT_SEQUENCE.map(({ slug: format }) => ({ part, chapter, section, format }))
  );
}

export async function generateMetadata({ params }: FormatRouteProps): Promise<Metadata> {
  const { part: partSlug, chapter: chapterSlug, section: sectionSlug, format: formatSlug } = await params;
  const found = getSectionBySlugs(partSlug, chapterSlug, sectionSlug);
  const format = getFormatBySlug(formatSlug);
  if (!found || !format) return {};
  const { part, section } = found;
  const topic = getTopicContentBySlug(sectionSlug);
  return formatSeo(part, section, format, topic).metadata;
}

export default async function FormatPage({ params }: FormatRouteProps) {
  const { part: partSlug, chapter: chapterSlug, section: sectionSlug, format: formatSlug } = await params;
  const found = getSectionBySlugs(partSlug, chapterSlug, sectionSlug);
  const fmt = getFormatBySlug(formatSlug);
  const topic = getTopicContentBySlug(sectionSlug);
  if (!found || !fmt || !topic) notFound();

  const { part, chapter, section } = found;
  const { jsonLd } = formatSeo(part, section, fmt, topic);
  const backdropClassName = `format-bg-${fmt.slug}`;

  return (
    <PageFrame currentSectionId={section.id} className={backdropClassName}>
      <JsonLd data={jsonLd} />
      <FormatBar part={part} chapter={chapter} section={section} format={fmt} />
      <main className={MAIN_CLASS_NAME}>
        <FormatRenderer slug={fmt.slug} topic={topic} />
        <ConceptFootnote section={section} formatSlug={fmt.slug} concepts={topic.concepts} />
      </main>
    </PageFrame>
  );
}
