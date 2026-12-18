import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { flatMap } from "lodash-es";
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
} from "@/data/catalog";
import { getTopicContentBySlug } from "@/data/topics";
import navCopy from "@/data/copy/navigation.json";
import { JsonLd } from "@/components/seo/JsonLd";
import { formatSeo } from "@/lib/seo/route-seo";
import { formatPage as s } from "./page.styles";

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
  const shellClassName = pageShell({ className: `format-bg-${fmt.slug}` });
  const partUrl = `/${part.slug}`;
  const sectionUrl = getSectionUrl(section);

  return (
    <div className={shellClassName}>
      <SiteHeader currentSectionId={section.id} />
      <JsonLd data={jsonLd} />

      <div className={s.bar()}>
        <div className={s.barInner()}>
          <nav className={s.crumbs()}>
            <AppLink href={partUrl} className="hover:underline">{part.title}</AppLink>
            <ChevronRight className="h-3.5 w-3.5" />
            <span>{chapter.title}</span>
            <ChevronRight className="h-3.5 w-3.5" />
            <AppLink href={sectionUrl} className={s.sectionLink()}>{section.shortTitle}</AppLink>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-primary">{fmt.title}</span>
          </nav>
          <AppLink href={sectionUrl} className={s.tocLink()}>
            {navCopy.formatPage.tocLink}
          </AppLink>
        </div>
      </div>

      <main className="flex-1">
        <FormatRenderer slug={fmt.slug} topic={topic} />
        <ConceptFootnote section={section} formatSlug={fmt.slug} concepts={topic.concepts} />
      </main>
      <SiteFooter />
    </div>
  );
}
