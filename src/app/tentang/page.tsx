import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import {
  PiCodeBold,
  PiCoffeeDuotone,
  PiArrowSquareOutBold,
  PiHeartDuotone,
  PiBookOpenTextDuotone,
  PiArrowRightBold,
} from "react-icons/pi";
import { GiCompass, GiSparkles } from "react-icons/gi";

export const metadata: Metadata = {
  title: "Tentang & Dukungan · @raitucarp",
  description:
    "Mengenal @raitucarp, developer full stack di balik proyek karya dan portofolio Logika, serta dukungan melalui Saweria.",
};

const SAWERIA_QR_URL =
  "https://saweria.co/widgets/qr?streamKey=5bb3165606b2e19bad39357e2deefcbe";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1 mx-auto max-w-5xl w-full px-4 sm:px-6 py-12 space-y-10">
        {/* Editorial Hero */}
        <header className="paper-card almanac-hero-mesh rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider"
              style={{
                backgroundColor: "color-mix(in srgb, var(--accent-primary) 14%, transparent)",
                color: "var(--accent-primary)",
              }}
            >
              <GiSparkles className="h-3.5 w-3.5" /> Tentang Proyek & Pembuat
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold leading-[1.1]">
              Merangkai Logika Menjadi Karya yang Hidup
            </h1>
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              <strong>Logika</strong> (<code>logika.raitucarp.name</code>) dibangun sebagai ruang belajar
              penalaran berbahasa Indonesia yang membumi, visual, dan interaktif—sekaligus menjadi
              bagian dari perjalanan pembangunan karya serta portofolio rekayasa web oleh{" "}
              <strong style={{ color: "var(--accent-primary)" }}>@raitucarp</strong>.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="paper-card rounded-2xl overflow-hidden p-1.5">
              <img
                src="/images/ornaments/pelajari-codex.webp"
                alt="Ilustrasi almanak proyek Logika"
                className="w-full h-52 sm:h-56 object-cover rounded-xl art-adaptive"
              />
            </div>
          </div>
        </header>

        {/* Creator Profile (@raitucarp) + Saweria QR Support */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Creator Bio Card */}
          <div className="lg:col-span-7 paper-card ambient-surface-gradient rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div
                  className="h-14 w-14 rounded-2xl flex items-center justify-center font-display font-bold text-xl text-white shrink-0 shadow-sm"
                  style={{
                    background:
                      "linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))",
                  }}
                >
                  RC
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-2xl font-bold">@raitucarp</h2>
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11px] font-bold"
                      style={{
                        backgroundColor:
                          "color-mix(in srgb, var(--accent-secondary) 16%, transparent)",
                        color: "var(--accent-secondary)",
                      }}
                    >
                      <PiCodeBold className="h-3.5 w-3.5" /> Full Stack Developer
                    </span>
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: "var(--ink-muted)" }}>
                    Kreator & Pengembang · logika.raitucarp.name
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-sm sm:text-base leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                <p>
                  Halo! Saya <strong>@raitucarp</strong>, seorang <strong>developer full stack</strong> yang
                  gemar membangun aplikasi web, antarmuka interaktif, eksperimen visual, dan sistem
                  perangkat lunak dari sisi antarmuka hingga arsitektur belakang layar.
                </p>
                <p>
                  Proyek <strong>Logika</strong> ini adalah bagian dari pembangunan karya dan portofolio
                  saya—sebuah eksplorasi tentang bagaimana topik abstrak seperti logika formal dan teori
                  himpunan dapat diterjemahkan menjadi pengalaman baca, permainan 3D, cerita sastra,
                  animasi visual, dan pohon kemahiran yang menyenangkan bagi pembaca awam di Indonesia.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t" style={{ borderColor: "var(--border-hairline)" }}>
              <a
                href="https://github.com/raitucarp"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white transition-transform hover:scale-[1.02]"
                style={{ backgroundColor: "var(--accent-primary)" }}
              >
                GitHub @raitucarp <PiArrowSquareOutBold className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://github.com/raitucarp/logika"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold border transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                style={{
                  borderColor: "var(--border-strong)",
                  backgroundColor: "var(--bg-surface)",
                }}
              >
                Repositori Proyek <PiArrowSquareOutBold className="h-3.5 w-3.5" />
              </a>
              <Link
                href="/jelajah"
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                style={{ color: "var(--accent-secondary)" }}
              >
                Jelajahi Materi <PiArrowRightBold className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Saweria QR Code Support Card */}
          <div className="lg:col-span-5 paper-card rounded-3xl p-6 sm:p-7 flex flex-col items-center text-center justify-between gap-4">
            <div className="space-y-1.5">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider"
                style={{
                  backgroundColor: "color-mix(in srgb, var(--accent-gold) 18%, transparent)",
                  color: "var(--accent-gold)",
                }}
              >
                <PiCoffeeDuotone className="h-3.5 w-3.5" /> Dukung Karya @raitucarp
              </span>
              <h2 className="font-display text-xl font-bold">Traktir Kopi via Saweria</h2>
              <p className="text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                Jika proyek ini bermanfaat atau menginspirasi, Anda dapat memindai kode QR di bawah ini
                untuk mendukung pengembangan bab-bab berikutnya.
              </p>
            </div>

            {/* Clean Light Frame for Scannable QR Widget */}
            <div
              className="w-full max-w-[290px] rounded-2xl overflow-hidden shadow-inner bg-white p-2 border"
              style={{ borderColor: "var(--border-strong)" }}
            >
              <iframe
                src={SAWERIA_QR_URL}
                title="QR Code Saweria untuk @raitucarp"
                className="w-full h-[300px] border-0 rounded-xl"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
            </div>

            <a
              href={SAWERIA_QR_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
              style={{ color: "var(--accent-primary)" }}
            >
              <PiHeartDuotone className="h-4 w-4" /> Buka halaman QR Saweria secara langsung
              <PiArrowSquareOutBold className="h-3.5 w-3.5" />
            </a>
          </div>
        </section>

        {/* Open Source & Attribution Card */}
        <section className="paper-inset rounded-3xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="space-y-2">
            <div
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
              style={{ color: "var(--accent-secondary)" }}
            >
              <PiBookOpenTextDuotone className="h-4 w-4" /> Sumber Pustaka & Lisensi Terbuka
            </div>
            <h3 className="font-display text-2xl font-bold">Diadaptasi dari Open Logic Project</h3>
            <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              Struktur materi dan landasan matematis situs ini diadaptasi ke dalam Bahasa Indonesia dari{" "}
              <a
                href="https://openlogicproject.org/"
                target="_blank"
                rel="noreferrer"
                className="underline font-medium"
              >
                Open Logic Project
              </a>{" "}
              (
              <a
                href="https://github.com/OpenLogicProject/OpenLogic/"
                target="_blank"
                rel="noreferrer"
                className="underline font-medium"
              >
                repositori resmi
              </a>
              ) yang dirilis secara terbuka di bawah lisensi{" "}
              <a
                href="https://creativecommons.org/licenses/by/4.0/"
                target="_blank"
                rel="noreferrer"
                className="underline font-medium"
              >
                Creative Commons Attribution 4.0 (CC BY 4.0)
              </a>
              .
            </p>
          </div>

          <div className="flex flex-wrap md:justify-end gap-3">
            <Link
              href="/peta"
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white"
              style={{ backgroundColor: "var(--accent-secondary)" }}
            >
              <GiCompass className="h-4 w-4" /> Buka Peta Petualangan
            </Link>
            <Link
              href="/profil"
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold border"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--bg-surface)",
              }}
            >
              Lihat Pohon Kemahiran
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
