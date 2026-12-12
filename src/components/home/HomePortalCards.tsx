import React from "react";
import { GiTreasureMap, GiTrophyCup, GiCompass, GiOpenBook } from "react-icons/gi";
import { PiArrowRightBold } from "react-icons/pi";
import { AppLink } from "@/components/ui/primitives";
import pagesCopy from "@/data/copy/pages.json";

export function HomePortalCards() {
  const { portal } = pagesCopy.home;

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <AppLink
          href="/peta/"
          className="lg:col-span-7 paper-card paper-card-interactive rounded-3xl overflow-hidden relative group min-h-[260px] flex items-end"
        >
          <img
            src={portal.mapImage}
            alt={portal.mapImageAlt}
            className="absolute inset-0 h-full w-full object-cover art-adaptive"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/68 to-black/20" />
          <div className="relative p-6 sm:p-8 text-white space-y-2 [text-shadow:0_1px_8px_rgba(0,0,0,0.7)]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/65 border border-white/15 backdrop-blur-sm px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-200">
              <GiTreasureMap className="h-3.5 w-3.5" /> {portal.mapBadge}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">{portal.mapHeading}</h2>
            <p className="text-sm text-white/95 max-w-lg">
              {portal.mapDescription}
            </p>
            <span className="inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-amber-200">
              {portal.mapCta} <PiArrowRightBold className="h-4 w-4" />
            </span>
          </div>
        </AppLink>

        <div className="lg:col-span-5 paper-card ambient-surface-gradient rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-gold)" }}>
              <GiTrophyCup className="h-4 w-4" /> {portal.progressBadge}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">{portal.progressHeading}</h2>
            <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              {portal.progressDescription}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <AppLink
              href="/profil/"
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.03]"
              style={{ backgroundColor: "var(--accent-secondary)" }}
            >
              <GiCompass className="h-4 w-4" /> {portal.profileCta}
            </AppLink>
            <AppLink
              href="/jelajah/"
              className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/5"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
            >
              <GiOpenBook className="h-4 w-4" /> {portal.catalogCta}
            </AppLink>
          </div>
        </div>
      </div>
    </section>
  );
}
