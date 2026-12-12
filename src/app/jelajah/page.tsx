import React from "react";
import type { Metadata } from "next";
import { ArrowRight, Lock, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AppLink } from "@/components/ui/primitives";
import { OPENLOGIC_PARTS, getSectionUrl } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";

const { jelajah } = pagesCopy;

export const metadata: Metadata = {
  title: jelajah.metadataTitle,
  description: jelajah.metadataDescription,
};

export default function StructureHubPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 py-12">
        <header className="mb-12 max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: "var(--accent-primary)" }}>
            {jelajah.eyebrow}
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-2">
            {jelajah.heading}
          </h1>
          <p className="text-base mt-3 leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            {jelajah.lead}
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {OPENLOGIC_PARTS.map((part) => {
            const isLive = part.status === "live";
            return (
              <div
                key={part.id}
                className={`paper-card rounded-3xl p-6 flex flex-col justify-between gap-5 ${
                  isLive ? "paper-card-interactive ambient-surface-gradient" : "opacity-75"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-code text-xs font-bold" style={{ color: "var(--accent-primary)" }}>
                      {jelajah.stagePrefix} {String(part.order).padStart(2, "0")}
                    </span>
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase"
                      style={{
                        backgroundColor: isLive
                          ? "color-mix(in srgb, var(--accent-secondary) 16%, transparent)"
                          : "var(--bg-elevated)",
                        color: isLive ? "var(--accent-secondary)" : "var(--ink-muted)",
                      }}
                    >
                      {isLive ? <Sparkles className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                      {isLive ? jelajah.liveLabel : jelajah.soonLabel}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display text-2xl font-bold">{part.title}</h2>
                    <p className="text-xs mt-0.5" style={{ color: "var(--ink-muted)" }}>
                      {part.realmName}
                    </p>
                  </div>

                  <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                    {part.description}
                  </p>

                  {isLive && part.chapters[0] && (
                    <div className="pt-2 space-y-2">
                      {part.chapters[0].sections
                        .filter((s) => s.status === "live")
                        .map((sec) => (
                          <AppLink
                            key={sec.id}
                            href={getSectionUrl(sec)}
                            className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors hover:opacity-85"
                            style={{
                              backgroundColor: "var(--bg-elevated)",
                              color: "var(--ink-primary)",
                            }}
                          >
                            <span>{sec.title}</span>
                            <ArrowRight className="h-3.5 w-3.5" style={{ color: "var(--accent-primary)" }} />
                          </AppLink>
                        ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t text-xs" style={{ borderColor: "var(--border-hairline)", color: "var(--ink-muted)" }}>
                  <span>
                    {part.chapterCount} {jelajah.chapterUnit} · {part.sectionCount} {jelajah.sectionUnit}
                  </span>
                  {isLive && (
                    <AppLink
                      href={`/${part.slug}`}
                      className="font-semibold underline underline-offset-4"
                      style={{ color: "var(--accent-primary)" }}
                    >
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
