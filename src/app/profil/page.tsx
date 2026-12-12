import React from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SkillTreeView } from "@/components/SkillTreeView";
import pagesCopy from "@/data/copy/pages.json";

const { profil } = pagesCopy;

export const metadata: Metadata = {
  title: profil.metadataTitle,
  description: profil.metadataDescription,
};

export default function ProfilePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 py-12">
        <header className="mb-8">
          <span className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: "var(--accent-gold)" }}>
            {profil.eyebrow}
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-2">
            {profil.heading}
          </h1>
        </header>
        <SkillTreeView />
      </main>
      <SiteFooter />
    </div>
  );
}
