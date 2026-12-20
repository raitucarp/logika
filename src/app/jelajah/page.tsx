import React from "react";
import type { Metadata } from "next";
import { PageFrame } from "@/components/PageFrame";
import { container, eyebrow, text } from "@/components/ui/recipes";
import { OPENLOGIC_PARTS } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { SITE_ROUTES } from "@/data/routes";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { explore as exploreStyles } from "./page.styles";
import { PartOverviewCard } from "./part-overview-card";
import type { PartNode } from "@/data/catalog/types";

const { metadataTitle, metadataDescription, eyebrow: eyebrowText, heading, lead } = pagesCopy.jelajah;
const CLASS_NAMES = {
  main: container({ pad: "page", className: "flex-1" }),
  heading: "mb-12 max-w-3xl",
  eyebrow: eyebrow({ layout: "text", weight: "bold" }),
  title: "mt-2 font-display text-4xl font-bold sm:text-5xl",
  lead: text({ size: "base", className: "mt-3" }),
} as const;

export const metadata: Metadata = buildPageMetadata({
  title: metadataTitle,
  description: metadataDescription,
  path: SITE_ROUTES.catalog,
});

const ExploreHeading = () => (
  <header className={CLASS_NAMES.heading}>
    <span className={CLASS_NAMES.eyebrow}>{eyebrowText}</span>
    <h1 className={CLASS_NAMES.title}>{heading}</h1>
    <p className={CLASS_NAMES.lead}>{lead}</p>
  </header>
);

const renderPartCard = (part: PartNode) => <PartOverviewCard key={part.id} part={part} />;

export default function StructureHubPage() {
  const partCards = OPENLOGIC_PARTS.map(renderPartCard);
  return (
    <PageFrame>
      <main className={CLASS_NAMES.main}>
        <ExploreHeading />
        <div className={exploreStyles.grid()}>{partCards}</div>
      </main>
    </PageFrame>
  );
}
