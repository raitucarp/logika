import React from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { RpgWorldMap } from "@/components/RpgWorldMap";
import pagesCopy from "@/data/copy/pages.json";

const { peta } = pagesCopy;

export const metadata: Metadata = {
  title: peta.metadataTitle,
  description: peta.metadataDescription,
};

export default function WorldMapPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 py-12">
        <header className="mb-8 max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: "var(--accent-gold)" }}>
            {peta.eyebrow}
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-2">
            {peta.heading}
          </h1>
          <p className="text-base mt-3 leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            {peta.lead}
          </p>
        </header>
        <RpgWorldMap />
      </main>
      <SiteFooter />
    </div>
  );
}
