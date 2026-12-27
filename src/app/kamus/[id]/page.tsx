import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { map } from "lodash-es";
import {
  GLOSSARY_CARDS,
  GLOSSARY_ENTRY_IDS,
  findGlossaryEntryPlace,
  type GlossaryEntryPlace,
} from "@/components/glossary/glossary-entry-place";
import { relatedCardsOf } from "@/components/glossary/glossary-related";
import { GlossaryEntryDetails } from "@/components/glossary/GlossaryEntryDetails";
import { GlossaryEntryRelated } from "@/components/glossary/GlossaryEntryRelated";
import { GlossaryEntrySiblings } from "@/components/glossary/GlossaryEntrySiblings";
import { GlossaryEntrySpecimen } from "@/components/glossary/GlossaryEntrySpecimen";
import { glossaryEntry as entryStyles } from "@/components/glossary/GlossaryEntry.styles";
import { CrumbTrail } from "@/components/navigation/Breadcrumbs";
import { PageFrame } from "@/components/PageFrame";
import { JsonLinkedData } from "@/components/seo/JsonLinkedData";
import { PageMain } from "@/components/ui/PageMain";
import { container } from "@/components/ui/recipes";
import { glossaryExtraOf } from "@/data/glossary-extras";
import { glossaryEntryCrumbs, glossaryEntryJsonLinkedData, glossaryEntryMetadata } from "@/lib/seo/glossary-entry-seo";

interface GlossaryEntryRouteProps {
  readonly params: Promise<GlossaryEntryParameters>;
}

interface GlossaryEntryParameters {
  readonly id: string;
}

const MAIN_CLASS_NAME = container({ width: "6xl", pad: "toc", className: "flex-1 space-y-10" });

/** Only the entries in the glossary have a page; any other address is not found. */
export const dynamicParams = false;

const parametersOf = (id: string): GlossaryEntryParameters => ({ id });

export function generateStaticParams() {
  return map(GLOSSARY_ENTRY_IDS, parametersOf);
}

export async function generateMetadata({ params }: GlossaryEntryRouteProps): Promise<Metadata> {
  const { id } = await params;
  const place = findGlossaryEntryPlace(id);
  return place ? glossaryEntryMetadata(place) : {};
}

interface EntryLayoutProps {
  readonly children: React.ReactNode;
}

/** The specimen beside the text from tablets on, above it on a phone. */
const EntryLayout = ({ children }: EntryLayoutProps) => <div className={entryStyles.layout()}>{children}</div>;

interface EntryContentProps {
  readonly place: GlossaryEntryPlace;
}

/** Everything below the trail: the entry, what it means, what to read next, and its neighbours. */
function EntryContent({ place }: EntryContentProps) {
  const { card, group, previous, next } = place;
  const { entry } = card;
  const extra = glossaryExtraOf(entry.id);
  const relatedCards = relatedCardsOf(card, group, GLOSSARY_CARDS);
  return (
    <>
      <EntryLayout>
        <GlossaryEntrySpecimen entry={entry} />
        <GlossaryEntryDetails card={card} extra={extra} />
      </EntryLayout>
      <GlossaryEntryRelated cards={relatedCards} />
      <GlossaryEntrySiblings previous={previous} next={next} />
    </>
  );
}

export default async function GlossaryEntryPage({ params }: GlossaryEntryRouteProps) {
  const { id } = await params;
  const place = findGlossaryEntryPlace(id);
  if (!place) notFound();
  const crumbs = glossaryEntryCrumbs(place);
  const structuredData = glossaryEntryJsonLinkedData(place);
  return (
    <PageFrame>
      <JsonLinkedData data={structuredData} />
      <PageMain className={MAIN_CLASS_NAME}>
        <CrumbTrail crumbs={crumbs} />
        <EntryContent place={place} />
      </PageMain>
    </PageFrame>
  );
}
