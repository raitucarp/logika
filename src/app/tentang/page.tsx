import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PiBookOpenTextDuotone } from "react-icons/pi";
import { GiCompass, GiSparkles } from "react-icons/gi";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CreatorSupportGrid } from "@/components/about/CreatorSupportGrid";

export const metadata: Metadata = {
  title: "Tentang & Dukungan · @raitucarp",
  description:
    "Mengenal @raitucarp, developer full stack di balik proyek karya dan portofolio Logika, serta dukungan melalui Saweria.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-5xl w-full px-4 sm:px-6 py-12 space-y-10">
        <header className="paper-card almanac-hero-mesh rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider"
              style={{ backgroundColor: "color-mix(in srgb, var(--accent-primary) 14%, transparent)", color: "var(--accent-primary)" }}
            >
              <GiSparkles className="h-3.5 w-3.5" /> Tentang Proyek & Pembuat
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold leading-[1.1]">
              Merangkai Logika Menjadi Karya yang Hidup
            </h1>
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              <strong>Logika</strong> (<code>logika.raitucarp.name</code>) dibangun sebagai ruang belajar penalaran berbahasa Indonesia yang membumi, visual, dan interaktif—sekaligus menjadi bagian dari perjalanan pembangunan karya serta portofolio rekayasa web oleh{" "}
              <strong style={{ color: "var(--accent-primary)" }}>@raitucarp</strong>.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="paper-card rounded-2xl overflow-hidden p-1.5">
              <img src="/images/ornaments/pelajari-codex.webp" alt="Ilustrasi almanak proyek Logika" className="w-full h-52 sm:h-56 object-cover rounded-xl art-adaptive" />
            </div>
          </div>
        </header>

        <CreatorSupportGrid />

        <section className="paper-inset rounded-3xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-secondary)" }}>
              <PiBookOpenTextDuotone className="h-4 w-4" /> Sumber Pustaka & Lisensi Terbuka
            </div>
            <h3 className="font-display text-2xl font-bold">Diadaptasi dari Open Logic Project</h3>
            <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              Struktur materi dan landasan matematis situs ini diadaptasi ke dalam Bahasa Indonesia dari{" "}
              <a href="https://openlogicproject.org/" target="_blank" rel="noreferrer" className="underline font-medium">Open Logic Project</a>{" "}
              (<a href="https://github.com/OpenLogicProject/OpenLogic/" target="_blank" rel="noreferrer" className="underline font-medium">repositori resmi</a>) di bawah lisensi{" "}
              <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" className="underline font-medium">CC BY 4.0</a>.
            </p>
          </div>
          <div className="flex flex-wrap md:justify-end gap-3">
            <Link href="/peta" className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white" style={{ backgroundColor: "var(--accent-secondary)" }}>
              <GiCompass className="h-4 w-4" /> Buka Peta Petualangan
            </Link>
            <Link href="/profil" className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold border" style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}>
              Lihat Pohon Kemahiran
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
