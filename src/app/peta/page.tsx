import React from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { RpgWorldMap } from "@/components/RpgWorldMap";

export const metadata: Metadata = {
  title: "Peta Petualangan — Benua Nalar",
  description:
    "Jelajahi seluruh perjalanan belajar logika melalui peta dunia fantasi yang dapat digeser, diperbesar, dan diklik.",
};

export default function WorldMapPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 py-12">
        <header className="mb-8 max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: "var(--accent-gold)" }}>
            Peta Petualangan
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-2">
            Benua Nalar
          </h1>
          <p className="text-base mt-3 leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            Seluruh perjalanan belajar logika terbentang dari pesisir teori himpunan hingga puncak pembuktian dan ketakterhinggaan. Klik wilayah yang bercahaya untuk mulai menjelajah.
          </p>
        </header>
        <RpgWorldMap />
      </main>
      <SiteFooter />
    </div>
  );
}
