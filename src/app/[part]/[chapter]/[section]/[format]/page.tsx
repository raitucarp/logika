import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ConceptFootnote } from "@/components/ConceptFootnote";
import { FormatRenderer } from "@/components/formats/FormatRenderer";
import { AppLink } from "@/components/ui/primitives";
import {
  FORMAT_SEQUENCE,
  getFormatBySlug,
  getLiveSections,
  getSectionBySlugs,
  getSectionUrl,
  type FormatSlug,
} from "@/data/catalog";
import { getTopicContentBySlug } from "@/data/topics";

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
  return {
    title: `${found.section.title} — ${fmt.title}`,
    description: `${fmt.description} Topik: ${found.section.title}.`,
  };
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
    <div className={`min-h-screen flex flex-col format-bg-${fmt.slug}`}>
      <SiteHeader currentSectionId={section.id} />

      <div className="border-b py-2.5" style={{ borderColor: "var(--border-hairline)", backgroundColor: "color-mix(in srgb, var(--bg-surface) 78%, transparent)" }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-xs">
          <nav className="flex flex-wrap items-center gap-1.5" style={{ color: "var(--ink-muted)" }}>
            <AppLink href={`/${part.slug}`} className="hover:underline">{part.title}</AppLink>
            <ChevronRight className="h-3.5 w-3.5" />
            <span>{chapter.title}</span>
            <ChevronRight className="h-3.5 w-3.5" />
            <AppLink href={getSectionUrl(section)} className="hover:underline font-medium" style={{ color: "var(--ink-primary)" }}>{section.shortTitle}</AppLink>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold" style={{ color: "var(--accent-primary)" }}>{fmt.title}</span>
          </nav>
          <AppLink href={getSectionUrl(section)} className="text-[11px] font-semibold underline underline-offset-4" style={{ color: "var(--ink-secondary)" }}>
            Daftar Isi Topik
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
