"use client";

import React from "react";
import Link from "next/link";
import { useAtomValue } from "jotai";
import { motion } from "framer-motion";
import {
  GiCompass,
  GiGamepad,
  GiOpenBook,
  GiFairyWand,
  GiQuillInk,
  GiScrollUnfurled,
  GiChatBubble,
  GiConversation,
  GiCrystalBall,
  GiWaves,
  GiMusicalNotes,
  GiWrench,
  GiThirdEye,
  GiFilmProjector,
  GiHelp,
  GiSpellBook,
  GiSparkles,
} from "react-icons/gi";
import { PiCheckCircleFill, PiArrowRightBold } from "react-icons/pi";
import { FORMAT_SEQUENCE, getSectionUrl, type FormatSlug, type SectionNode } from "@/data/catalog";
import { gamificationAtom } from "@/store/atoms";

const FORMAT_ICONS: Record<FormatSlug, React.ComponentType<{ className?: string }>> = {
  landing: GiCompass,
  interaktif: GiGamepad,
  cerpen: GiOpenBook,
  fabel: GiFairyWand,
  puisi: GiQuillInk,
  ayat: GiScrollUnfurled,
  sokrates: GiChatBubble,
  utas: GiConversation,
  aforisme: GiCrystalBall,
  kesadaran: GiWaves,
  lagu: GiMusicalNotes,
  rakit: GiWrench,
  imajinasi: GiThirdEye,
  animasi: GiFilmProjector,
  faq: GiHelp,
  pelajari: GiSpellBook,
};

// Avoid duplicating hero.webp on Card 01!
const FORMAT_CARD_IMAGES: Record<FormatSlug, (slug: string) => string> = {
  landing: (s) => {
    if (s === "ekstensionalitas") return `/images/${s}/section-set.webp`;
    if (s === "himpunan-penting") return `/images/${s}/section-numbers.webp`;
    if (s === "gabungan-dan-irisan") return `/images/${s}/section-union.webp`;
    return `/images/${s}/section-subset.webp`;
  },
  interaktif: (s) => {
    if (s === "ekstensionalitas") return `/images/${s}/section-order-dup.webp`;
    if (s === "himpunan-penting") return `/images/${s}/section-strings.webp`;
    if (s === "gabungan-dan-irisan") return `/images/${s}/section-intersection.webp`;
    return `/images/${s}/section-powerset.webp`;
  },
  cerpen: (s) => `/images/${s}/cerpen-intermezzo-1.webp`,
  fabel: (s) => `/images/${s}/fabel-1.webp`,
  puisi: (s) => `/images/${s}/puisi-art.webp`,
  ayat: (s) => `/images/${s}/cerpen-intermezzo-2.webp`,
  sokrates: (s) => {
    if (s === "ekstensionalitas") return `/images/${s}/section-builder.webp`;
    if (s === "himpunan-penting") return `/images/${s}/section-infinite.webp`;
    if (s === "gabungan-dan-irisan") return `/images/${s}/section-difference.webp`;
    return `/images/${s}/section-antisymmetry.webp`;
  },
  utas: (s) => {
    if (s === "ekstensionalitas") return `/images/${s}/section-empty.webp`;
    if (s === "himpunan-penting") return `/images/${s}/section-strings.webp`;
    if (s === "gabungan-dan-irisan") return `/images/${s}/section-union.webp`;
    return `/images/${s}/section-element-vs-subset.webp`;
  },
  aforisme: (s) => `/images/${s}/guided-1.webp`,
  kesadaran: (s) =>
    s === "ekstensionalitas" || s === "himpunan-bagian"
      ? `/images/${s}/guided-2.webp`
      : `/images/${s}/cerpen-intermezzo-2.webp`,
  lagu: (s) => `/images/${s}/lagu-cover.webp`,
  rakit: (s) => {
    if (s === "ekstensionalitas") return `/images/${s}/section-order-dup.webp`;
    if (s === "himpunan-penting") return `/images/${s}/section-numbers.webp`;
    if (s === "gabungan-dan-irisan") return `/images/${s}/section-difference.webp`;
    return `/images/${s}/section-powerset.webp`;
  },
  imajinasi: (s) =>
    s === "ekstensionalitas" || s === "himpunan-bagian"
      ? `/images/${s}/guided-2.webp`
      : `/images/${s}/guided-1.webp`,
  animasi: (s) => `/images/${s}/hero.webp`,
  faq: (s) => {
    if (s === "ekstensionalitas") return `/images/${s}/section-set.webp`;
    if (s === "himpunan-penting") return `/images/${s}/section-infinite.webp`;
    if (s === "gabungan-dan-irisan") return `/images/${s}/section-intersection.webp`;
    return `/images/${s}/section-subset.webp`;
  },
  pelajari: () => `/images/site/part-sfr-hero.webp`,
};

const PATHWAY_GROUPS: { title: string; subtitle: string; slugs: FormatSlug[] }[] = [
  {
    title: "1. Pintu Masuk & Eksperimen",
    subtitle: "Mulai dari pengantar ringan, mainkan langsung, rakit konsepnya, atau saksikan animasinya.",
    slugs: ["landing", "interaktif", "rakit", "animasi"],
  },
  {
    title: "2. Kisah, Dongeng & Nada",
    subtitle: "Nikmati gagasan yang sama dalam balutan cerita pendek, dongeng anak, puisi, dan lagu.",
    slugs: ["cerpen", "fabel", "puisi", "lagu"],
  },
  {
    title: "3. Obrolan & Renungan",
    subtitle: "Uji keyakinan lewat bincang Sokrates, utas santai, ayat renungan, hingga bayangan terpandu.",
    slugs: ["sokrates", "utas", "ayat", "imajinasi"],
  },
  {
    title: "4. Ringkasan & Rujukan Mendalam",
    subtitle: "Untaian singkat, aliran pikiran, tanya jawab tuntas, sampai naskah formal lengkap.",
    slugs: ["aforisme", "kesadaran", "faq", "pelajari"],
  },
];

export function TopicTocGrid({ section }: { section: SectionNode }) {
  const gamification = useAtomValue(gamificationAtom);
  const doneCount = gamification.completedKeys.filter((k) =>
    k.startsWith(`${section.id}:`)
  ).length;
  const formatMap = new Map(FORMAT_SEQUENCE.map((f) => [f.slug, f]));

  return (
    <div className="space-y-12">
      <div className="flex flex-wrap items-center justify-between gap-3 paper-inset rounded-2xl px-5 py-4">
        <div className="text-sm font-semibold">
          Kemajuan Topik:{" "}
          <span style={{ color: "var(--accent-secondary)" }}>
            {doneCount} dari {FORMAT_SEQUENCE.length} Selesai
          </span>
        </div>
        <Link
          href={getSectionUrl(section, "landing")}
          className="inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold text-white shadow-sm transition-transform hover:scale-[1.03]"
          style={{ backgroundColor: "var(--accent-primary)" }}
        >
          Mulai dari Pengantar Ringan <PiArrowRightBold className="h-3.5 w-3.5" />
        </Link>
      </div>

      {PATHWAY_GROUPS.map((group) => (
        <section key={group.title} className="space-y-4">
          <div>
            <h2 className="font-display text-2xl font-bold">{group.title}</h2>
            <p className="text-xs sm:text-sm mt-0.5" style={{ color: "var(--ink-secondary)" }}>
              {group.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {group.slugs.map((slug) => {
              const fmt = formatMap.get(slug)!;
              const Icon = FORMAT_ICONS[slug];
              const done = gamification.completedKeys.includes(`${section.id}:${fmt.slug}`);
              const img = FORMAT_CARD_IMAGES[fmt.slug](section.slug);
              return (
                <motion.div
                  key={fmt.slug}
                  whileHover={{ y: -3 }}
                  transition={{ type: "spring", stiffness: 320, damping: 24 }}
                >
                  <Link
                    href={getSectionUrl(section, fmt.slug)}
                    className={`paper-card rounded-3xl overflow-hidden group flex flex-col h-full bg-gradient-to-br ${fmt.gradient}`}
                    style={{
                      borderColor: done ? "var(--accent-secondary)" : "var(--border-hairline)",
                    }}
                  >
                    <div className="relative h-36 overflow-hidden">
                      <img
                        src={img}
                        alt={`${fmt.title} — ${section.title}`}
                        className="h-full w-full object-cover art-adaptive"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                      <div className="absolute top-2.5 left-2.5 flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold bg-black/70 text-white backdrop-blur-xs">
                        <Icon className="h-3.5 w-3.5 text-amber-300" />
                        <span>{String(fmt.index).padStart(2, "0")}</span>
                      </div>
                      {done && (
                        <div
                          className="absolute top-2.5 right-2.5 rounded-full p-0.5 text-white"
                          style={{ backgroundColor: "var(--accent-secondary)" }}
                        >
                          <PiCheckCircleFill className="h-4 w-4" />
                        </div>
                      )}
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <h3 className="font-display font-bold text-base leading-snug">
                          {fmt.title}
                        </h3>
                        <p className="text-xs mt-1.5 leading-relaxed line-clamp-3" style={{ color: "var(--ink-secondary)" }}>
                          {fmt.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t text-[11px]" style={{ borderColor: "var(--border-hairline)" }}>
                        <span className="inline-flex items-center gap-1 font-semibold" style={{ color: "var(--accent-gold)" }}>
                          <GiSparkles className="h-3 w-3" /> +{fmt.xp} Poin
                        </span>
                        <span style={{ color: "var(--ink-muted)" }}>~{fmt.minutes} mnt</span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
