import React from "react";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SectionCard } from "@/components/part/SectionCard";
import { OPENLOGIC_PARTS, getPartBySlug } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";

export function generateStaticParams() {
  return OPENLOGIC_PARTS.filter((p) => p.status === "live").map((p) => ({
    part: p.slug,
  }));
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
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 py-10 space-y-10">
        <header className="paper-card ambient-surface-gradient rounded-[2rem] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: "var(--accent-primary)" }}>
              {partCopy.stagePrefix} {String(part.order).padStart(2, "0")} · {part.realmName}
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold">{part.title}</h1>
            <p className="text-base leading-relaxed" style={{ color: "var(--ink-secondary)" }}>{part.description}</p>
          </div>
          {part.heroImage && (
            <div className="lg:col-span-5">
              <img src={part.heroImage} alt={part.title} className="w-full h-52 object-cover rounded-2xl art-adaptive shadow-md" />
            </div>
          )}
        </header>

        <div className="space-y-8">
          {part.chapters.map((chap, cIdx) => (
            <section key={chap.id} className="paper-card rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-mono-code font-bold uppercase" style={{ color: "var(--accent-secondary)" }}>
                    {partCopy.chapterPrefix} {cIdx + 1}
                  </span>
                  <h2 className="font-display text-2xl font-bold mt-0.5">{chap.title}</h2>
                </div>
                <span className="text-xs font-semibold" style={{ color: "var(--ink-muted)" }}>
                  {chap.status === "live" ? partCopy.liveLabel : partCopy.soonLabel}
                </span>
              </div>
              <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>{chap.description}</p>

              {chap.sections.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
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
