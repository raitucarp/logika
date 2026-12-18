import React from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SkillTreeView } from "@/components/SkillTreeView";
import { container, eyebrow, pageShell } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

const { profil } = pagesCopy;
const { metadataTitle, metadataDescription, eyebrow: eyebrowText, heading } = profil;
const mainClassName = container({ width: "6xl", pad: "page", className: "flex-1" });
const eyebrowClassName = eyebrow({ layout: "text", tone: "gold", weight: "bold" });

export const metadata: Metadata = buildPageMetadata({
  title: metadataTitle,
  description: metadataDescription,
  path: "/profil/",
});

export default function ProfilePage() {
  return (
    <div className={pageShell()}>
      <SiteHeader />
      <main className={mainClassName}>
        <header className="mb-8">
          <span className={eyebrowClassName}>{eyebrowText}</span>
          <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">{heading}</h1>
        </header>
        <SkillTreeView />
      </main>
      <SiteFooter />
    </div>
  );
}
