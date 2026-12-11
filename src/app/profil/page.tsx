import React from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SkillTreeView } from "@/components/SkillTreeView";

export const metadata: Metadata = {
  title: "Pohon Kemahiran, Poin & Lencana",
  description:
    "Pantau poin belajar, gelar, rangkaian hari, pohon kemahiran, dan lencana yang telah Anda raih.",
};

export default function ProfilePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 py-12">
        <header className="mb-8">
          <span className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: "var(--accent-gold)" }}>
            Catatan Perjalananmu
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-2">
            Pohon Kemahiran & Lencana
          </h1>
        </header>
        <SkillTreeView />
      </main>
      <SiteFooter />
    </div>
  );
}
