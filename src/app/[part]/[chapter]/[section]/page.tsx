import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { TopicTocGrid } from "@/components/TopicTocGrid";
import { AppLink } from "@/components/ui/primitives";
import { container, coverImage, eyebrow, heading, pageShell, surface, text } from "@/components/ui/recipes";
import { getLiveSections, getSectionBySlugs } from "@/data/catalog";
import navCopy from "@/data/copy/navigation.json";
import { sectionToc as s } from "./page.styles";
import { getTopicContentBySlug } from "@/data/topics";
import { JsonLd } from "@/components/seo/JsonLd";
import { sectionSeo } from "@/lib/seo/route-seo";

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
  return sectionSeo(found.part, found.section, getTopicContentBySlug(section)).metadata;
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
    <div className={pageShell()}>
      <SiteHeader currentSectionId={section.id} />
      <JsonLd data={sectionSeo(part, section, getTopicContentBySlug(section.slug)).jsonLd} />

      <main className={container({ pad: "toc", className: "flex-1 space-y-10" })}>
        <nav className={s.crumbs()}>
          <AppLink href="/" className="hover:underline">{navCopy.sectionPage.breadcrumbHome}</AppLink>
          <ChevronRight className="h-3.5 w-3.5" />
          <AppLink href={`/${part.slug}`} className="hover:underline">{part.title}</AppLink>
          <ChevronRight className="h-3.5 w-3.5" />
          <span>{chapter.title}</span>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-ink">{section.title}</span>
        </nav>

        <header className={surface({ ambient: true, radius: "hero", padding: "xl", className: s.hero() })}>
          <div className="space-y-4 lg:col-span-7">
            <span className={eyebrow({ layout: "text", weight: "bold" })}>
              {chapter.title} · {section.questName}
            </span>
            <h1 className={heading({ level: "page" })}>{section.title}</h1>
            <p className={text({ size: "base" })}>{section.summary}</p>
          </div>
          {section.heroImage && (
            <div className="lg:col-span-5">
              <img
                src={section.heroImage}
                alt={section.title}
                className={coverImage({ height: "xl", adaptive: false, rounded: "2xl", className: "shadow-md" })}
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
