import React from "react";
import Link from "next/link";
import { GiTreasureMap, GiTrophyCup, GiSparkles, GiCompass, GiOpenBook } from "react-icons/gi";
import { PiArrowRightBold } from "react-icons/pi";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getLiveSections, getSectionUrl } from "@/data/catalog";

export default function HomePage() {
  const liveSections = getLiveSections();

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Warm Editorial Hero */}
        <section className="relative overflow-hidden almanac-hero-mesh border-b" style={{ borderColor: "var(--border-hairline)" }}>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <span
                className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide"
                style={{
                  backgroundColor: "color-mix(in srgb, var(--accent-primary) 13%, transparent)",
                  color: "var(--accent-primary)",
                }}
              >
                <GiSparkles className="h-3.5 w-3.5" />
                Belajar Berpikir Jernih, Pelan-Pelan
              </span>

              <h1 className="font-display text-4xl sm:text-6xl font-bold leading-[1.06] tracking-tight">
                Sebenarnya, apa itu <span className="gradient-ink-text">Logika</span>?
              </h1>

              <p className="text-lg sm:text-xl leading-relaxed max-w-2xl" style={{ color: "var(--ink-secondary)" }}>
                Merawat kejernihan pikiran dimulai dari pertanyaan paling sederhana: kapan dua kumpulan sungguh sama, kapan satu gagasan termuat di dalam yang lain, dan bagaimana menarik kesimpulan tanpa tergesa-gesa.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={getSectionUrl(liveSections[0], "landing")}
                  className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-transform hover:scale-[1.03] active:scale-[0.98]"
                  style={{ backgroundColor: "var(--accent-primary)" }}
                >
                  Mulai dari Bab Pertama <PiArrowRightBold className="h-4 w-4" />
                </Link>
                <Link
                  href="/peta"
                  className="inline-flex items-center gap-2 rounded-full border px-6 py-3.5 text-sm font-semibold transition-all hover:bg-black/5 dark:hover:bg-white/5"
                  style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                >
                  <GiTreasureMap className="h-4 w-4" style={{ color: "var(--accent-secondary)" }} /> Buka Peta Petualangan
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="paper-card ambient-surface-gradient rounded-[2rem] p-3 animate-float-slow">
                <div className="relative overflow-hidden rounded-[1.4rem]">
                  <img
                    src="/images/site/part-sfr-hero.webp"
                    alt="Ilustrasi Gerbang Teori Himpunan"
                    className="w-full h-64 sm:h-72 object-cover art-adaptive"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/55 to-transparent px-4 py-3.5 flex items-center justify-between text-xs text-white">
                    <span>Pilih caramu sendiri untuk mengerti</span>
                    <span className="font-semibold text-amber-300">Terbuka Gratis</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Gerbang Pertama: 2 Live Topics */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: "var(--accent-secondary)" }}>
                Gerbang Pertama · Bab Himpunan
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold mt-1">
                Pilih Topik untuk Mulai Menjelajah
              </h2>
            </div>
            <Link href="/jelajah" className="text-sm font-semibold underline underline-offset-4" style={{ color: "var(--accent-primary)" }}>
              Lihat seluruh daftar bab →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {liveSections.map((sec, idx) => (
              <Link
                key={sec.id}
                href={getSectionUrl(sec)}
                className="paper-card paper-card-interactive rounded-3xl overflow-hidden group flex flex-col"
              >
                <div className="h-56 overflow-hidden relative">
                  <img
                    src={sec.heroImage}
                    alt={sec.title}
                    className="h-full w-full object-cover art-adaptive"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-4 rounded-full bg-black/65 backdrop-blur-sm px-3 py-1 text-[11px] font-semibold text-white">
                    Bagian {idx + 1} · {sec.questName}
                  </span>
                </div>
                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="font-display text-2xl font-bold">{sec.title}</h3>
                    <p className="text-sm mt-2 leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                      {sec.summary}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t text-sm" style={{ borderColor: "var(--border-hairline)" }}>
                    <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: "var(--accent-primary)" }}>
                      Masuk & Mulai Belajar <PiArrowRightBold className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-semibold" style={{ color: "var(--accent-gold)" }}>
                      Hingga {sec.estimatedTotalXp} Poin
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Focused Fantasy World Map Portal (Instead of bloated duplicate map!) */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Link
              href="/peta"
              className="lg:col-span-7 paper-card paper-card-interactive rounded-3xl overflow-hidden relative group min-h-[260px] flex items-end"
            >
              <img
                src="/images/site/world-map-parchment.webp"
                alt="Peta Benua Nalar"
                className="absolute inset-0 h-full w-full object-cover art-adaptive"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
              <div className="relative p-6 sm:p-8 text-white space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-sm px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                  <GiTreasureMap className="h-3.5 w-3.5" /> Peta Petualangan
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold">
                  Jelajahi Benua Nalar
                </h2>
                <p className="text-sm text-white/85 max-w-lg">
                  Sembilan belas wilayah pengetahuan terbentang dari Pesisir Himpunan Awal hingga Ngarai Gödel. Buka peta interaktif penuh untuk menelusuri rute belajarmu.
                </p>
                <span className="inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-amber-300">
                  Buka Peta Interaktif <PiArrowRightBold className="h-4 w-4" />
                </span>
              </div>
            </Link>

            <div className="lg:col-span-5 paper-card ambient-surface-gradient rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-gold)" }}>
                  <GiTrophyCup className="h-4 w-4" /> Kemajuan & Pohon Kemahiran
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold">
                  Ikuti Iramamu Sendiri
                </h2>
                <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                  Setiap bacaan, percakapan, dan percobaan yang kamu tuntaskan akan membuka lencana dan menumbuhkan pohon kemahiranmu secara otomatis di perangkat ini.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/profil"
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.03]"
                  style={{ backgroundColor: "var(--accent-secondary)" }}
                >
                  <GiCompass className="h-4 w-4" /> Pohon Kemahiran
                </Link>
                <Link
                  href="/jelajah"
                  className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                  style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                >
                  <GiOpenBook className="h-4 w-4" /> Daftar Bab
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
