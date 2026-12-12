import type React from "react";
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
} from "react-icons/gi";
import type { FormatSlug } from "@/data/catalog";

export const FORMAT_ICONS: Record<FormatSlug, React.ComponentType<{ className?: string }>> = {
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

export const FORMAT_CARD_IMAGES: Record<FormatSlug, (slug: string) => string> = {
  landing: (s) =>
    s === "ekstensionalitas"
      ? `/images/${s}/section-set.webp`
      : s === "himpunan-penting"
      ? `/images/${s}/section-numbers.webp`
      : s === "gabungan-dan-irisan"
      ? `/images/${s}/section-union.webp`
      : `/images/${s}/section-subset.webp`,
  interaktif: (s) =>
    s === "ekstensionalitas"
      ? `/images/${s}/section-order-dup.webp`
      : s === "himpunan-penting"
      ? `/images/${s}/section-strings.webp`
      : s === "gabungan-dan-irisan"
      ? `/images/${s}/section-intersection.webp`
      : `/images/${s}/section-powerset.webp`,
  cerpen: (s) => `/images/${s}/cerpen-intermezzo-1.webp`,
  fabel: (s) => `/images/${s}/fabel-1.webp`,
  puisi: (s) => `/images/${s}/puisi-art.webp`,
  ayat: (s) => `/images/${s}/cerpen-intermezzo-2.webp`,
  sokrates: (s) =>
    s === "ekstensionalitas"
      ? `/images/${s}/section-builder.webp`
      : s === "himpunan-penting"
      ? `/images/${s}/section-infinite.webp`
      : s === "gabungan-dan-irisan"
      ? `/images/${s}/section-difference.webp`
      : `/images/${s}/section-antisymmetry.webp`,
  utas: (s) =>
    s === "ekstensionalitas"
      ? `/images/${s}/section-empty.webp`
      : s === "himpunan-penting"
      ? `/images/${s}/section-strings.webp`
      : s === "gabungan-dan-irisan"
      ? `/images/${s}/section-union.webp`
      : `/images/${s}/section-element-vs-subset.webp`,
  aforisme: (s) => `/images/${s}/guided-1.webp`,
  kesadaran: (s) =>
    s === "ekstensionalitas" || s === "himpunan-bagian"
      ? `/images/${s}/guided-2.webp`
      : `/images/${s}/cerpen-intermezzo-2.webp`,
  lagu: (s) => `/images/${s}/lagu-cover.webp`,
  rakit: (s) =>
    s === "ekstensionalitas"
      ? `/images/${s}/section-order-dup.webp`
      : s === "himpunan-penting"
      ? `/images/${s}/section-numbers.webp`
      : s === "gabungan-dan-irisan"
      ? `/images/${s}/section-difference.webp`
      : `/images/${s}/section-powerset.webp`,
  imajinasi: (s) =>
    s === "ekstensionalitas" || s === "himpunan-bagian"
      ? `/images/${s}/guided-2.webp`
      : `/images/${s}/guided-1.webp`,
  animasi: (s) => `/images/${s}/hero.webp`,
  faq: (s) =>
    s === "ekstensionalitas"
      ? `/images/${s}/section-set.webp`
      : s === "himpunan-penting"
      ? `/images/${s}/section-infinite.webp`
      : s === "gabungan-dan-irisan"
      ? `/images/${s}/section-intersection.webp`
      : `/images/${s}/section-subset.webp`,
  pelajari: () => `/images/site/part-sfr-hero.webp`,
};

export const PATHWAY_GROUPS: { title: string; subtitle: string; slugs: FormatSlug[] }[] = [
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
