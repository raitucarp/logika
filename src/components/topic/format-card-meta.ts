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
import { PATHWAY_GROUPS, type FormatSlug } from "@/data/catalog";

export { PATHWAY_GROUPS };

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
  rakit: (s) =>
    s === "ekstensionalitas"
      ? `/images/${s}/section-builder.webp`
      : s === "himpunan-penting"
      ? `/images/${s}/section-infinite.webp`
      : s === "gabungan-dan-irisan"
      ? `/images/${s}/section-difference.webp`
      : `/images/${s}/section-antisymmetry.webp`,
  animasi: (s) => `/images/${s}/hero.webp`,
  cerpen: (s) =>
    s === "ekstensionalitas" || s === "himpunan-bagian"
      ? `/images/${s}/cerpen-bg.webp`
      : `/images/${s}/cerpen-intermezzo-1.webp`,
  fabel: (s) => `/images/${s}/fabel-1.webp`,
  puisi: (s) => `/images/${s}/puisi-art.webp`,
  lagu: (s) => `/images/${s}/lagu-cover.webp`,
  sokrates: () => `/images/ornaments/sokrates-agora.webp`,
  utas: () => `/images/ornaments/utas-sparks.webp`,
  ayat: () => `/images/ornaments/ayat-scroll.webp`,
  imajinasi: (s) => `/images/${s}/guided-1.webp`,
  aforisme: () => `/images/ornaments/aforisme-prism.webp`,
  kesadaran: () => `/images/ornaments/kesadaran-waves.webp`,
  faq: () => `/images/ornaments/faq-compass.webp`,
  pelajari: () => `/images/ornaments/pelajari-codex.webp`,
};

export const FORMAT_CARD_OBJECT_POS: Partial<Record<FormatSlug, string>> = {
  puisi: "object-bottom",
};
