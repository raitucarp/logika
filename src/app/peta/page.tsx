import React from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { RpgWorldMap } from "@/components/RpgWorldMap";
import { container, eyebrow, pageShell, text } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import seoCopy from "@/data/copy/seo.json";

const { peta } = pagesCopy;

export const metadata: Metadata = buildPageMetadata({
  title: peta.metadataTitle,
  description: peta.metadataDescription,
  path: "/peta/",
  imageKey: seoCopy.og.mapImage,
});

export default function WorldMapPage() {
  return (
    <div className={pageShell()}>
      <SiteHeader />
      <main className={container({ pad: "page", className: "flex-1" })}>
        <header className="mb-8 max-w-3xl">
          <span className={eyebrow({ layout: "text", tone: "gold", weight: "bold" })}>{peta.eyebrow}</span>
          <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">{peta.heading}</h1>
          <p className={text({ size: "base", className: "mt-3" })}>{peta.lead}</p>
        </header>
        <RpgWorldMap />
      </main>
      <SiteFooter />
    </div>
  );
}
