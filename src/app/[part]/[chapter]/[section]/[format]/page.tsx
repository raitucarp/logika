import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ConceptFootnote } from "@/components/ConceptFootnote";
import { FormatRenderer } from "@/components/formats/FormatRenderer";
import { AppLink } from "@/components/ui/primitives";
import { pageShell } from "@/components/ui/recipes";
import {
  FORMAT_SEQUENCE,
  getFormatBySlug,
  getLiveSections,
  getSectionBySlugs,
  getSectionUrl,
  type FormatSlug,
} from "@/data/catalog";
import { getTopicContentBySlug } from "@/data/topics";
import navCopy from "@/data/copy/navigation.json";
import { JsonLd } from "@/components/seo/JsonLd";
import { formatSeo } from "@/lib/seo/route-seo";
import { formatPage as s } from "./page.styles";

export function generateStaticParams() {
  const params: { part: string; chapter: string; section: string; format: string }[] = [];
  for (const sec of getLiveSections()) {
    for (const fmt of FORMAT_SEQUENCE) {
      params.push({ part: sec.partSlug, chapter: sec.chapterSlug, section: sec.slug, format: fmt.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ part: string; chapter: string; section: string; format: string }>;
}): Promise<Metadata> {
  const { part, chapter, section, format } = await params;
  const found = getSectionBySlugs(part, chapter, section);
  const fmt = getFormatBySlug(format);
  if (!found || !fmt) return {};
  return formatSeo(found.part, found.section, fmt, getTopicContentBySlug(section)).metadata;
}

export default async function FormatPage({
  params,
}: {
  params: Promise<{ part: string; chapter: string; section: string; format: string }>;
}) {
  const { part: partSlug, chapter: chapterSlug, section: sectionSlug, format: formatSlug } = await params;
  const found = getSectionBySlugs(partSlug, chapterSlug, sectionSlug);
  const fmt = getFormatBySlug(formatSlug);
  const topic = getTopicContentBySlug(sectionSlug);
  if (!found || !fmt || !topic) notFound();

  const { part, chapter, section } = found;

  return (
    <div className={pageShell({ className: `format-bg-${fmt.slug}` })}>
      <SiteHeader currentSectionId={section.id} />
      <JsonLd data={formatSeo(part, section, fmt, topic).jsonLd} />

      <div className={s.bar()}>
        <div className={s.barInner()}>
          <nav className={s.crumbs()}>
            <AppLink href={`/${part.slug}`} className="hover:underline">{part.title}</AppLink>
            <ChevronRight className="h-3.5 w-3.5" />
            <span>{chapter.title}</span>
            <ChevronRight className="h-3.5 w-3.5" />
            <AppLink href={getSectionUrl(section)} className={s.sectionLink()}>{section.shortTitle}</AppLink>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-primary">{fmt.title}</span>
          </nav>
          <AppLink href={getSectionUrl(section)} className={s.tocLink()}>
            {navCopy.formatPage.tocLink}
          </AppLink>
        </div>
      </div>

      <main className="flex-1">
        <FormatRenderer slug={fmt.slug as FormatSlug} topic={topic} />
        <ConceptFootnote section={section} formatSlug={fmt.slug} concepts={topic.concepts} />
      </main>
      <SiteFooter />
    </div>
  );
}
