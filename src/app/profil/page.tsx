import React from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SkillTreeView } from "@/components/SkillTreeView";
import { container, eyebrow, pageShell } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";

const { profil } = pagesCopy;

export const metadata: Metadata = {
  title: profil.metadataTitle,
  description: profil.metadataDescription,
};

export default function ProfilePage() {
  return (
    <div className={pageShell()}>
      <SiteHeader />
      <main className={container({ width: "6xl", pad: "page", className: "flex-1" })}>
        <header className="mb-8">
          <span className={eyebrow({ layout: "text", tone: "gold", weight: "bold" })}>{profil.eyebrow}</span>
          <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">{profil.heading}</h1>
        </header>
        <SkillTreeView />
      </main>
      <SiteFooter />
    </div>
  );
}
