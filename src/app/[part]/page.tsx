import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SectionCard } from "@/components/part/SectionCard";
import { OPENLOGIC_PARTS, getPartBySlug } from "@/data/catalog";
import { container, eyebrow, pageShell, pill, surface, text } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import { partHub as s } from "./page.styles";
import { JsonLd } from "@/components/seo/JsonLd";
import { partSeo } from "@/lib/seo/route-seo";
import { chapterPotential, formatPointCount, partPotential } from "@/lib/gamification/points";

export function generateStaticParams() {
  return OPENLOGIC_PARTS.filter((p) => p.status === "live").map((p) => ({
    part: p.slug,
  }));
}

export async function generateMetadata({ params }: { params: Promise<{ part: string }> }): Promise<Metadata> {
  const part = getPartBySlug((await params).part);
  return part ? partSeo(part).metadata : {};
}

export default async function PartHubPage({
  params,
}: {
  params: Promise<{ part: string }>;
}) {
  const { part: partSlug } = await params;
  const part = getPartBySlug(partSlug);
  if (!part) notFound();

  const { part: partCopy } = pagesCopy;
  const fallbackImg = part.heroImage || partCopy.fallbackImage;

  return (
    <div className={pageShell()}>
      <SiteHeader />
      <JsonLd data={partSeo(part).jsonLd} />
      <main className={container({ width: "6xl", pad: "toc", className: "flex-1 space-y-10" })}>
        <header className={surface({ ambient: true, radius: "hero", padding: "lg", className: s.hero() })}>
          <div className="space-y-3 lg:col-span-7">
            <span className={eyebrow({ layout: "text", weight: "bold" })}>
              {partCopy.stagePrefix} {String(part.order).padStart(2, "0")} · {part.realmName}
            </span>
            <h1 className="font-display text-4xl font-bold sm:text-5xl">{part.title}</h1>
            <p className={text({ size: "base" })}>{part.description}</p>
            {partPotential(part) > 0 && (
              <p className={pill({ tone: "gold" })}>
                {partCopy.partPointsPrefix} {formatPointCount(partPotential(part))} {partCopy.sectionPointsUnit}
              </p>
            )}
          </div>
          {part.heroImage && (
            <div className="lg:col-span-5">
              <img src={part.heroImage} alt={part.title} className={s.heroImage()} />
            </div>
          )}
        </header>

        <div className="space-y-8">
          {part.chapters.map((chap, cIdx) => (
            <section key={chap.id} className={surface({ padding: "lg", className: "space-y-5" })}>
              <div className={s.chapterHead()}>
                <div>
                  <span className={s.chapterLabel()}>
                    {partCopy.chapterPrefix} {cIdx + 1}
                  </span>
                  <h2 className="mt-0.5 font-display text-2xl font-bold">{chap.title}</h2>
                </div>
                <span className="text-xs font-semibold text-ink-muted">
                  {chap.status === "live" ? partCopy.liveLabel : partCopy.soonLabel}
                  {chapterPotential(chap) > 0 &&
                    ` · ${partCopy.sectionPointsPrefix} ${formatPointCount(chapterPotential(chap))} ${partCopy.sectionPointsUnit}`}
                </span>
              </div>
              <p className={text({ leading: "none" })}>{chap.description}</p>

              {chap.sections.length > 0 && (
                <div className={s.sectionGrid()}>
                  {chap.sections.map((sec) => (
                    <SectionCard key={sec.id} sec={sec} fallbackImg={fallbackImg} />
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
