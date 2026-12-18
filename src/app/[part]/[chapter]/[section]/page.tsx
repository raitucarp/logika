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

interface SectionRouteProps {
  readonly params: Promise<{ part: string; chapter: string; section: string }>;
}

const MAIN_CLASS_NAME = container({ pad: "toc", className: "flex-1 space-y-10" });
const HERO_CLASS_NAME = surface({ ambient: true, radius: "hero", padding: "xl", className: s.hero() });
const HERO_IMAGE_CLASS_NAME = coverImage({ height: "xl", adaptive: false, rounded: "2xl", className: "shadow-md" });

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

function SectionHeroImage({ heroImage, title }: { readonly heroImage?: string; readonly title: string }) {
  if (!heroImage) return null;
  return (
    <div className="lg:col-span-5">
      <img src={heroImage} alt={title} className={HERO_IMAGE_CLASS_NAME} />
    </div>
  );
}

export default async function SectionTocPage({ params }: SectionRouteProps) {
  const { part: partSlug, chapter: chapterSlug, section: sectionSlug } = await params;
  const found = getSectionBySlugs(partSlug, chapterSlug, sectionSlug);
  if (!found) notFound();

  const { part, chapter, section } = found;
  const topic = getTopicContentBySlug(section.slug);
  const { jsonLd } = sectionSeo(part, section, topic);
  const partUrl = `/${part.slug}`;
  const questLine = `${chapter.title} · ${section.questName}`;

  return (
    <div className={pageShell()}>
      <SiteHeader currentSectionId={section.id} />
      <JsonLd data={jsonLd} />

      <main className={MAIN_CLASS_NAME}>
        <nav className={s.crumbs()}>
          <AppLink href="/" className="hover:underline">{navCopy.sectionPage.breadcrumbHome}</AppLink>
          <ChevronRight className="h-3.5 w-3.5" />
          <AppLink href={partUrl} className="hover:underline">{part.title}</AppLink>
          <ChevronRight className="h-3.5 w-3.5" />
          <span>{chapter.title}</span>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-ink">{section.title}</span>
        </nav>

        <header className={HERO_CLASS_NAME}>
          <div className="space-y-4 lg:col-span-7">
            <span className={eyebrow({ layout: "text", weight: "bold" })}>{questLine}</span>
            <h1 className={heading({ level: "page" })}>{section.title}</h1>
            <p className={text({ size: "base" })}>{section.summary}</p>
          </div>
          <SectionHeroImage heroImage={section.heroImage} title={section.title} />
        </header>

        <TopicTocGrid section={section} />
      </main>

      <SiteFooter />
    </div>
  );
}
