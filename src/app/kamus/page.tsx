import React from "react";
import type { Metadata } from "next";
import { GlossaryExplorer } from "@/components/glossary/GlossaryExplorer";
import { buildGlossaryGroups } from "@/components/glossary/glossaryData";
import { JsonLinkedData } from "@/components/seo/JsonLinkedData";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { container, eyebrow, heading, pageShell, text } from "@/components/ui/recipes";
import navigationCopy from "@/data/copy/navigation.json";
import pagesCopy from "@/data/copy/pages.json";
import { glossaryJsonLinkedData } from "@/lib/seo/glossary-json-linked-data";
import { breadcrumbJsonLinkedData } from "@/lib/seo/json-linked-data";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

const {
  metadataTitle: title,
  metadataDescription: description,
  eyebrow: pageName,
  heading: question,
  lead,
} = pagesCopy.kamus;
const PATH = "/kamus/";
const INTRO_CLASS_NAME = "mb-10 max-w-3xl";
const MAIN_CLASS_NAME = container({ pad: "page", className: "flex-1" });
const EYEBROW_CLASS_NAME = eyebrow({ layout: "text", weight: "bold" });
const HEADING_CLASS_NAME = heading({ level: "display", spacing: "normal" });
const LEAD_CLASS_NAME = text({ size: "base", className: "mt-3" });

const GROUPS = buildGlossaryGroups();
const CRUMBS = [{ name: navigationCopy.sectionPage.breadcrumbHome, path: "/" }, { name: pageName }];
const STRUCTURED_DATA = [
  breadcrumbJsonLinkedData(CRUMBS),
  glossaryJsonLinkedData({ name: pageName, description, path: PATH }, GROUPS),
];

export const metadata: Metadata = buildPageMetadata({ title, description, path: PATH });

const GlossaryIntro = () => (
  <header className={INTRO_CLASS_NAME}>
    <span className={EYEBROW_CLASS_NAME}>{pageName}</span>
    <h1 className={HEADING_CLASS_NAME}>{question}</h1>
    <p className={LEAD_CLASS_NAME}>{lead}</p>
  </header>
);

export default function GlossaryPage() {
  return (
    <div className={pageShell()}>
      <JsonLinkedData data={STRUCTURED_DATA} />
      <SiteHeader />
      <main className={MAIN_CLASS_NAME}>
        <GlossaryIntro />
        <GlossaryExplorer groups={GROUPS} />
      </main>
      <SiteFooter />
    </div>
  );
}
