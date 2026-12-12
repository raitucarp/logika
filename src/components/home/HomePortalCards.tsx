import React from "react";
import Link from "next/link";
import { GiTreasureMap, GiTrophyCup, GiCompass, GiOpenBook } from "react-icons/gi";
import { PiArrowRightBold } from "react-icons/pi";

export function HomePortalCards() {
  return (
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
            <h2 className="font-display text-2xl sm:text-3xl font-bold">Jelajahi Benua Nalar</h2>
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
            <h2 className="font-display text-2xl sm:text-3xl font-bold">Ikuti Iramamu Sendiri</h2>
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
  );
}
