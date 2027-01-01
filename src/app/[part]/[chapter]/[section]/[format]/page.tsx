import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { flatMap, map } from "lodash-es";
import { PageFrame } from "@/components/PageFrame";
import { PageMain } from "@/components/ui/PageMain";
import { ConceptFootnote } from "@/components/ConceptFootnote";
import { FormatRenderer } from "@/components/formats/FormatRenderer";
import {
  getFormatBySlug,
  getLiveSections,
  getSectionBySlugs,
  getSectionFormats,
  isFormatPending,
} from "@/data/catalog";
import { getTopicContentBySlug } from "@/data/topics";
import { JsonLinkedData } from "@/components/seo/JsonLinkedData";
import { formatSeo } from "@/lib/seo/route-seo";
import { FormatBar } from "./format-bar";
import type { FormatDefinition, SectionNode } from "@/data/catalog/types";
import { ImageAltsProvider } from "@/components/ImageAlts";
import { imageAltsOfFolders } from "@/lib/image-alts/image-alts";
import { TopicPreviewMarks } from "@/components/preview/PreviewMarks";

const MAIN_CLASS_NAME = "flex-1";
/** Banners of the interactive formats live here, beside the topic's own pictures. */
const ORNAMENT_FOLDER = "ornaments";

interface FormatRouteProps {
  readonly params: Promise<{ part: string; chapter: string; section: string; format: string }>;
}

const listSectionFormats = (sectionNode: SectionNode) => {
  const { partSlug: part, chapterSlug: chapter, slug: section } = sectionNode;
  const createFormatParameters = ({ slug: format }: FormatDefinition) => ({ part, chapter, section, format });
  return map(getSectionFormats(sectionNode), createFormatParameters);
};

export function generateStaticParams() {
  return flatMap(getLiveSections(), listSectionFormats);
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
  const format = getFormatBySlug(formatSlug);
  const topic = getTopicContentBySlug(sectionSlug);
  if (!found || !format || !topic || isFormatPending(found.section, format.slug)) notFound();

  const { part, section } = found;
  const { jsonLinkedData } = formatSeo(part, section, format, topic);
  const backdropClassName = `format-bg-${format.slug}`;
  const chapterOrnaments = `${ORNAMENT_FOLDER}/${section.chapterSlug}`;
  const imageAlts = imageAltsOfFolders([section.slug, ORNAMENT_FOLDER, chapterOrnaments]);

  return (
    <PageFrame currentSectionId={section.id} className={backdropClassName}>
      <JsonLinkedData data={jsonLinkedData} />
      <FormatBar part={part} section={section} format={format} />
      <TopicPreviewMarks section={section} />
      <PageMain className={MAIN_CLASS_NAME}>
        <ImageAltsProvider alts={imageAlts}>
          <FormatRenderer slug={format.slug} topic={topic} chapterSlug={section.chapterSlug} />
        </ImageAltsProvider>
        <ConceptFootnote section={section} formatSlug={format.slug} concepts={topic.concepts} />
      </PageMain>
    </PageFrame>
  );
}
