import React from "react";
import type { Metadata } from "next";
import { ArrowRight, Lock, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AppLink } from "@/components/ui/primitives";
import { cardFooter, container, coverImage, eyebrow, pageShell, text } from "@/components/ui/recipes";
import { OPENLOGIC_PARTS, getSectionUrl } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { cn } from "@/lib/utils";
import { explore as s } from "./page.styles";

const { jelajah } = pagesCopy;

export const metadata: Metadata = buildPageMetadata({
  title: jelajah.metadataTitle,
  description: jelajah.metadataDescription,
  path: "/jelajah/",
});

export default function StructureHubPage() {
  return (
    <div className={pageShell()}>
      <SiteHeader />
      <main className={container({ pad: "page", className: "flex-1" })}>
        <header className="mb-12 max-w-3xl">
          <span className={eyebrow({ layout: "text", weight: "bold" })}>{jelajah.eyebrow}</span>
          <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">{jelajah.heading}</h1>
          <p className={text({ size: "base", className: "mt-3" })}>{jelajah.lead}</p>
        </header>

        <div className={s.grid()}>
          {OPENLOGIC_PARTS.map((part) => {
            const isLive = part.status === "live";
            return (
              <div key={part.id} className={s.card({ live: isLive })}>
                <div className="space-y-3">
                  {part.heroImage && (
                    <img
                      src={part.heroImage}
                      alt={`${jelajah.imageAltPrefix} ${part.realmName}`}
                      loading="lazy"
                      className={coverImage({ height: "sm", rounded: "2xl", className: "mb-2" })}
                    />
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className={s.stage()}>
                      {jelajah.stagePrefix} {String(part.order).padStart(2, "0")}
                    </span>
                    <span className={s.status({ live: isLive })}>
                      {isLive ? <Sparkles className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                      {isLive ? jelajah.liveLabel : jelajah.soonLabel}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display text-2xl font-bold">{part.title}</h2>
                    <p className="mt-0.5 text-xs text-ink-muted">{part.realmName}</p>
                  </div>

                  <p className={text()}>{part.description}</p>

                  {isLive && part.chapters[0] && (
                    <div className="space-y-2 pt-2">
                      {part.chapters[0].sections
                        .filter((sec) => sec.status === "live")
                        .map((sec) => (
                          <AppLink key={sec.id} href={getSectionUrl(sec)} className={s.sectionLink()}>
                            <span>{sec.title}</span>
                            <ArrowRight className="h-3.5 w-3.5 text-primary" />
                          </AppLink>
                        ))}
                    </div>
                  )}
                </div>

                <div className={cn(cardFooter(), s.footer())}>
                  <span>
                    {part.chapterCount} {jelajah.chapterUnit} · {part.sectionCount} {jelajah.sectionUnit}
                  </span>
                  {isLive && (
                    <AppLink href={`/${part.slug}`} className={s.openLink()}>
                      {jelajah.openPartCta}
                    </AppLink>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
