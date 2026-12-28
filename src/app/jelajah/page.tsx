import React from "react";
import type { Metadata } from "next";
import { PageFrame } from "@/components/PageFrame";
import { container, eyebrow, heading, text } from "@/components/ui/recipes";
import { OPENLOGIC_PARTS } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { SITE_ROUTES } from "@/data/routes";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { explore as exploreStyles } from "./page.styles";
import { PartOverviewCard } from "./part-overview-card";
import type { PartNode } from "@/data/catalog/types";
import { map } from "lodash-es";
import { routeLookOf } from "@/components/navigation/route-looks";
import { ICON_SIZES, IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { PageMain } from "@/components/ui/PageMain";

const { metadataTitle, metadataDescription, eyebrow: eyebrowText, heading: headingText, lead } = pagesCopy.jelajah;
const CLASS_NAMES = {
  main: container({ pad: "page", className: "flex-1" }),
  heading: "mb-12 max-w-3xl",
  eyebrow: eyebrow({ layout: "icon", weight: "bold" }),
  title: heading({ level: "display", spacing: "normal" }),
  lead: text({ size: "base", className: "mt-3" }),
} as const;

export const metadata: Metadata = buildPageMetadata({
  title: metadataTitle,
  description: metadataDescription,
  path: SITE_ROUTES.catalog,
});

const { icon: CatalogIcon } = routeLookOf(SITE_ROUTES.catalog);

const ExploreHeading = () => (
  <header className={CLASS_NAMES.heading}>
    <span className={CLASS_NAMES.eyebrow}>
      <CatalogIcon className={ICON_SIZES.sm} aria-hidden={IS_HIDDEN_FROM_READERS} /> {eyebrowText}
    </span>
    <h1 className={CLASS_NAMES.title}>{headingText}</h1>
    <p className={CLASS_NAMES.lead}>{lead}</p>
  </header>
);

interface PartGridProps {
  readonly children: React.ReactNode;
}

const PartGrid = ({ children }: PartGridProps) => <div className={exploreStyles.grid()}>{children}</div>;

const renderPartCard = (part: PartNode) => <PartOverviewCard key={part.id} part={part} />;

export default function StructureHubPage() {
  const partCards = map(OPENLOGIC_PARTS, renderPartCard);
  return (
    <PageFrame>
      <PageMain className={CLASS_NAMES.main}>
        <ExploreHeading />
        <PartGrid>{partCards}</PartGrid>
      </PageMain>
    </PageFrame>
  );
}
