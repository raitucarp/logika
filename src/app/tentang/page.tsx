import React from "react";
import type { Metadata } from "next";
import { PiBookOpenTextDuotone } from "react-icons/pi";
import { GiCompass, GiSparkles } from "react-icons/gi";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CreatorSupportGrid } from "@/components/about/CreatorSupportGrid";
import { AppLink } from "@/components/ui/primitives";
import aboutCopy from "@/data/copy/about.json";

export const metadata: Metadata = {
  title: aboutCopy.metadata.title,
  description: aboutCopy.metadata.description,
};

export default function AboutPage() {
  const { hero, creator, sourceCredit } = aboutCopy;

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-5xl w-full px-4 sm:px-6 py-12 space-y-10">
        <header className="paper-card almanac-hero-mesh rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider"
              style={{ backgroundColor: "color-mix(in srgb, var(--accent-primary) 14%, transparent)", color: "var(--accent-primary)" }}
            >
              <GiSparkles className="h-3.5 w-3.5" /> {hero.badge}
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold leading-[1.1]">
              {hero.heading}
            </h1>
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              <strong>Logika</strong> (<code>logika.raitucarp.name</code>) {hero.leadPrefix}{" "}
              <strong style={{ color: "var(--accent-primary)" }}>{creator.handle}</strong>.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="paper-card rounded-2xl overflow-hidden p-1.5">
              <img src={hero.image} alt={hero.imageAlt} className="w-full h-52 sm:h-56 object-cover rounded-xl art-adaptive" />
            </div>
          </div>
        </header>

        <CreatorSupportGrid />

        <section className="paper-inset rounded-3xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-secondary)" }}>
              <PiBookOpenTextDuotone className="h-4 w-4" /> {sourceCredit.badge}
            </div>
            <h3 className="font-display text-2xl font-bold">{sourceCredit.heading}</h3>
            <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              {sourceCredit.bodyPrefix}{" "}
              <a href={sourceCredit.openLogicUrl} target="_blank" rel="noreferrer" className="underline font-medium">
                {sourceCredit.openLogicLabel}
              </a>{" "}
              (
              <a href={sourceCredit.repoUrl} target="_blank" rel="noreferrer" className="underline font-medium">
                {sourceCredit.repoLabel}
              </a>
              ) {sourceCredit.licensePrefix}{" "}
              <a href={sourceCredit.licenseUrl} target="_blank" rel="noreferrer" className="underline font-medium">
                {sourceCredit.licenseLabel}
              </a>
              .
            </p>
          </div>
          <div className="flex flex-wrap md:justify-end gap-3">
            <AppLink href="/peta/" className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white" style={{ backgroundColor: "var(--accent-secondary)" }}>
              <GiCompass className="h-4 w-4" /> {sourceCredit.ctaMap}
            </AppLink>
            <AppLink href="/profil/" className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold border" style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}>
              {sourceCredit.ctaProfile}
            </AppLink>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
