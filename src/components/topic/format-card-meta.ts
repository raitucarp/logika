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
  GiConsoleController,
} from "react-icons/gi";
import { PATHWAY_GROUPS, type FormatSlug, type SectionNode } from "@/data/catalog";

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
  permainan: GiConsoleController,
};

const ORNAMENT_CARDS: Partial<Record<FormatSlug, string>> = {
  sokrates: "sokrates-agora",
  utas: "utas-sparks",
  ayat: "ayat-scroll",
  aforisme: "aforisme-prism",
  kesadaran: "kesadaran-waves",
  faq: "faq-compass",
  pelajari: "pelajari-codex",
};

const TOPIC_CARD_CONVENTION: Partial<Record<FormatSlug, string>> = {
  landing: "hero",
  interaktif: "hero",
  rakit: "hero",
  animasi: "hero",
  cerpen: "cerpen-intermezzo-1",
  fabel: "fabel-1",
  puisi: "puisi-art",
  lagu: "lagu-cover",
  imajinasi: "guided-1",
  permainan: "permainan",
};

/**
 * TOC card illustration for a format of a section.
 * Order: section `cardImages` override (catalog JSON) → shared ornament →
 * per-topic naming convention under `/images/<section-slug>/`.
 */
export function getFormatCardImage(section: SectionNode, slug: FormatSlug): string {
  const override = section.cardImages?.[slug];
  if (override) return override;
  const ornament = ORNAMENT_CARDS[slug];
  if (ornament) return `/images/ornaments/${ornament}.webp`;
  return `/images/${section.slug}/${TOPIC_CARD_CONVENTION[slug] ?? "hero"}.webp`;
}

export const FORMAT_CARD_OBJECT_POS: Partial<Record<FormatSlug, string>> = {
  puisi: "object-bottom",
};
