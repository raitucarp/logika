import React from "react";
import { GiTreasureMap, GiSparkles } from "react-icons/gi";
import { PiArrowRightBold } from "react-icons/pi";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { HomePortalCards } from "@/components/home/HomePortalCards";
import { AppLink } from "@/components/ui/primitives";
import { getLiveSections, getSectionUrl } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";

export default function HomePage() {
  const liveSections = getLiveSections();
  const { home } = pagesCopy;

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1">
        <section className="relative overflow-hidden almanac-hero-mesh border-b" style={{ borderColor: "var(--border-hairline)" }}>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <span
                className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide"
                style={{ backgroundColor: "color-mix(in srgb, var(--accent-primary) 13%, transparent)", color: "var(--accent-primary)" }}
              >
                <GiSparkles className="h-3.5 w-3.5" /> {home.heroBadge}
              </span>
              <h1 className="font-display text-4xl sm:text-6xl font-bold leading-[1.06] tracking-tight">
                {home.heroTitlePrefix} <span className="gradient-ink-text">{home.heroTitleHighlight}</span>
                {home.heroTitleSuffix}
              </h1>
              <p className="text-lg sm:text-xl leading-relaxed max-w-2xl" style={{ color: "var(--ink-secondary)" }}>
                {home.heroLead}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <AppLink
                  href={getSectionUrl(liveSections[0], "landing")}
                  className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-transform hover:scale-[1.03] active:scale-[0.98]"
                  style={{ backgroundColor: "var(--accent-primary)" }}
                >
                  {home.primaryCta} <PiArrowRightBold className="h-4 w-4" />
                </AppLink>
                <AppLink
                  href="/peta/"
                  className="inline-flex items-center gap-2 rounded-full border px-6 py-3.5 text-sm font-semibold transition-all hover:bg-black/5 dark:hover:bg-white/5"
                  style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                >
                  <GiTreasureMap className="h-4 w-4" style={{ color: "var(--accent-secondary)" }} /> {home.secondaryCta}
                </AppLink>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="paper-card ambient-surface-gradient rounded-[2rem] p-3 animate-float-slow">
                <div className="relative overflow-hidden rounded-[1.4rem]">
                  <img src={home.heroCardImage} alt={home.heroCardAlt} className="w-full h-64 sm:h-72 object-cover art-adaptive" />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/92 via-black/72 to-transparent px-4 pt-8 pb-3.5 flex items-center justify-between text-xs text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.75)]">
                    <span className="font-medium">{home.heroCardCaption}</span>
                    <span className="font-semibold text-amber-200">{home.heroCardBadge}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: "var(--accent-secondary)" }}>
                {home.topicsEyebrow}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold mt-1">{home.topicsHeading}</h2>
            </div>
            <AppLink href="/jelajah/" className="text-sm font-semibold underline underline-offset-4" style={{ color: "var(--accent-primary)" }}>
              {home.topicsAllLink}
            </AppLink>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {liveSections.map((sec, idx) => (
              <AppLink key={sec.id} href={getSectionUrl(sec)} className="paper-card paper-card-interactive rounded-3xl overflow-hidden group flex flex-col">
                <div className="h-56 overflow-hidden relative">
                  <img src={sec.heroImage} alt={sec.title} className="h-full w-full object-cover art-adaptive" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-4 rounded-full bg-black/70 backdrop-blur-sm px-3 py-1 text-[11px] font-semibold text-white">
                    {home.topicPartPrefix} {idx + 1} · {sec.questName}
                  </span>
                </div>
                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="font-display text-2xl font-bold">{sec.title}</h3>
                    <p className="text-sm mt-2 leading-relaxed" style={{ color: "var(--ink-secondary)" }}>{sec.summary}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t text-sm" style={{ borderColor: "var(--border-hairline)" }}>
                    <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: "var(--accent-primary)" }}>
                      {home.topicCardCta} <PiArrowRightBold className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-semibold" style={{ color: "var(--accent-gold)" }}>
                      {home.pointsPrefix} {sec.estimatedTotalXp} {home.pointsUnit}
                    </span>
                  </div>
                </div>
              </AppLink>
            ))}
          </div>
        </section>

        <HomePortalCards />
      </main>
      <SiteFooter />
    </div>
  );
}
