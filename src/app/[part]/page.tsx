import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { OPENLOGIC_PARTS, getPartBySlug } from "@/data/catalog";
import { container, pageShell } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import { JsonLd } from "@/components/seo/JsonLd";
import { partSeo } from "@/lib/seo/route-seo";
import { ChapterPanel, PartHero } from "./part-hub-parts";

interface PartRouteProps {
  readonly params: Promise<{ part: string }>;
}

const MAIN_CLASS_NAME = container({ width: "6xl", pad: "toc", className: "flex-1 space-y-10" });

export function generateStaticParams() {
  return OPENLOGIC_PARTS.filter(({ status }) => status === "live").map(({ slug }) => ({ part: slug }));
}

export async function generateMetadata({ params }: PartRouteProps): Promise<Metadata> {
  const { part: partSlug } = await params;
  const part = getPartBySlug(partSlug);
  return part ? partSeo(part).metadata : {};
}

export default async function PartHubPage({ params }: PartRouteProps) {
  const { part: partSlug } = await params;
  const part = getPartBySlug(partSlug);
  if (!part) notFound();

  const fallbackImg = part.heroImage || pagesCopy.part.fallbackImage;
  const { jsonLd } = partSeo(part);
  const chapterPanels = part.chapters.map((chapter, chapterIndex) => (
    <ChapterPanel key={chapter.id} chapter={chapter} chapterNumber={chapterIndex + 1} fallbackImg={fallbackImg} />
  ));

  return (
    <div className={pageShell()}>
      <SiteHeader />
      <JsonLd data={jsonLd} />
      <main className={MAIN_CLASS_NAME}>
        <PartHero part={part} />
        <div className="space-y-8">{chapterPanels}</div>
      </main>
      <SiteFooter />
    </div>
  );
}
