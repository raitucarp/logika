import React from "react";
import { map } from "lodash-es";
import type { Metadata } from "next";
import { GlossaryExplorer } from "@/components/glossary/GlossaryExplorer";
import { deckGroupsOf, deckSummaryOf } from "@/components/glossary/glossary-deck-data";
import { buildGlossaryGroups } from "@/components/glossary/glossaryData";
import { JsonLinkedData } from "@/components/seo/JsonLinkedData";
import { PageFrame } from "@/components/PageFrame";
import { container, eyebrow, heading, text } from "@/components/ui/recipes";
import navigationCopy from "@/data/copy/navigation.json";
import pagesCopy from "@/data/copy/pages.json";
import { SITE_ROUTES } from "@/data/routes";
import { GLOSSARY_PLACE, glossaryJsonLinkedData } from "@/lib/seo/glossary-json-linked-data";
import { breadcrumbJsonLinkedData } from "@/lib/seo/json-linked-data";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { routeLookOf } from "@/components/navigation/route-looks";
import { ICON_SIZES, IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { PageMain } from "@/components/ui/PageMain";

const {
  metadataTitle: title,
  metadataDescription: description,
  eyebrow: pageName,
  heading: question,
  lead,
} = pagesCopy.kamus;
const { path: PATH } = GLOSSARY_PLACE;
const INTRO_CLASS_NAME = "mb-10 max-w-3xl";
const MAIN_CLASS_NAME = container({ pad: "page", className: "flex-1" });
const EYEBROW_CLASS_NAME = eyebrow({ layout: "icon", weight: "bold" });
const { icon: GlossaryIcon } = routeLookOf(SITE_ROUTES.glossary);
const HEADING_CLASS_NAME = heading({ level: "display", spacing: "normal" });
const LEAD_CLASS_NAME = text({ size: "base", className: "mt-3" });

const GROUPS = buildGlossaryGroups();
/** The page holds each deck only as it is drawn closed; the cards come from `kartu.json` when they are needed. */
const DECK_SUMMARIES = map(deckGroupsOf(GROUPS), deckSummaryOf);
const CRUMBS = [{ name: navigationCopy.sectionPage.breadcrumbHome, path: "/" }, { name: pageName }];
const STRUCTURED_DATA = [
  breadcrumbJsonLinkedData(CRUMBS),
  glossaryJsonLinkedData({ ...GLOSSARY_PLACE, description }, GROUPS),
];

export const metadata: Metadata = buildPageMetadata({ title, description, path: PATH });

const GlossaryIntro = () => (
  <header className={INTRO_CLASS_NAME}>
    <span className={EYEBROW_CLASS_NAME}>
      <GlossaryIcon className={ICON_SIZES.sm} aria-hidden={IS_HIDDEN_FROM_READERS} /> {pageName}
    </span>
    <h1 className={HEADING_CLASS_NAME}>{question}</h1>
    <p className={LEAD_CLASS_NAME}>{lead}</p>
  </header>
);

export default function GlossaryPage() {
  return (
    <PageFrame>
      <JsonLinkedData data={STRUCTURED_DATA} />
      <PageMain className={MAIN_CLASS_NAME}>
        <GlossaryIntro />
        <GlossaryExplorer groups={DECK_SUMMARIES} />
      </PageMain>
    </PageFrame>
  );
}
