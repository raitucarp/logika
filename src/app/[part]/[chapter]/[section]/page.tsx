import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { TopicTocGrid } from "@/components/TopicTocGrid";
import { AppLink } from "@/components/ui/primitives";
import { getLiveSections, getSectionBySlugs } from "@/data/catalog";

export function generateStaticParams() {
  return getLiveSections().map((s) => ({
    part: s.partSlug,
    chapter: s.chapterSlug,
    section: s.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ part: string; chapter: string; section: string }>;
}): Promise<Metadata> {
  const { part, chapter, section } = await params;
  const found = getSectionBySlugs(part, chapter, section);
  if (!found) return {};
  return {
    title: `${found.section.title} — Daftar Sudut Pandang`,
    description: found.section.summary,
  };
}

export default async function SectionTocPage({
  params,
}: {
  params: Promise<{ part: string; chapter: string; section: string }>;
}) {
  const { part: partSlug, chapter: chapterSlug, section: sectionSlug } = await params;
  const found = getSectionBySlugs(partSlug, chapterSlug, sectionSlug);
  if (!found) notFound();

  const { part, chapter, section } = found;

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader currentSectionId={section.id} />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 py-10 space-y-10">
        <nav className="flex flex-wrap items-center gap-1.5 text-xs" style={{ color: "var(--ink-muted)" }}>
          <AppLink href="/" className="hover:underline">Beranda</AppLink>
          <ChevronRight className="h-3.5 w-3.5" />
          <AppLink href={`/${part.slug}`} className="hover:underline">{part.title}</AppLink>
          <ChevronRight className="h-3.5 w-3.5" />
          <span>{chapter.title}</span>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold" style={{ color: "var(--ink-primary)" }}>{section.title}</span>
        </nav>

        <header className="paper-card ambient-surface-gradient rounded-[2rem] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: "var(--accent-primary)" }}>
              {chapter.title} · {section.questName}
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold leading-tight">
              {section.title}
            </h1>
            <p className="text-base leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              {section.summary}
            </p>
          </div>
          {section.heroImage && (
            <div className="lg:col-span-5">
              <img
                src={section.heroImage}
                alt={section.title}
                className="w-full h-56 sm:h-64 object-cover rounded-2xl shadow-md"
              />
            </div>
          )}
        </header>

        <TopicTocGrid section={section} />
      </main>

      <SiteFooter />
    </div>
  );
}
