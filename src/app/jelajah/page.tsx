import React from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { container, eyebrow, pageShell, text } from "@/components/ui/recipes";
import { OPENLOGIC_PARTS } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { explore as s } from "./page.styles";
import { PartOverviewCard } from "./part-overview-card";

const { metadataTitle, metadataDescription, eyebrow: eyebrowText, heading, lead } = pagesCopy.jelajah;
const MAIN_CLASS_NAME = container({ pad: "page", className: "flex-1" });
const EYEBROW_CLASS_NAME = eyebrow({ layout: "text", weight: "bold" });
const LEAD_CLASS_NAME = text({ size: "base", className: "mt-3" });

export const metadata: Metadata = buildPageMetadata({
  title: metadataTitle,
  description: metadataDescription,
  path: "/jelajah/",
});

export default function StructureHubPage() {
  const partCards = OPENLOGIC_PARTS.map((part) => <PartOverviewCard key={part.id} part={part} />);
  return (
    <div className={pageShell()}>
      <SiteHeader />
      <main className={MAIN_CLASS_NAME}>
        <header className="mb-12 max-w-3xl">
          <span className={EYEBROW_CLASS_NAME}>{eyebrowText}</span>
          <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">{heading}</h1>
          <p className={LEAD_CLASS_NAME}>{lead}</p>
        </header>

        <div className={s.grid()}>{partCards}</div>
      </main>
      <SiteFooter />
    </div>
  );
}
