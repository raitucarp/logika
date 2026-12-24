/**
 * Every kind of page, and every one of the lesson forms, has its own family of analytics events: its events
 * start with its own prefix (`story_scroll`, `song_play`, `game_level_win`) and carry its own category.
 */
import { compact, split } from "lodash-es";
import type { FormatSlug } from "@/data/catalog/types";
import type { EventParams } from "./track";

export interface ActivityFamily {
  readonly prefix: string;
  readonly category: string;
  /** Where the activity takes place: part, chapter, topic and lesson form, as far as the page has them. */
  readonly place: EventParams;
}

const LESSON_PREFIXES: Readonly<Record<FormatSlug, string>> = {
  landing: "intro",
  interaktif: "lab",
  cerpen: "story",
  fabel: "fable",
  puisi: "poem",
  ayat: "verse",
  sokrates: "dialogue",
  utas: "thread",
  aforisme: "aphorism",
  kesadaran: "stream",
  lagu: "song",
  rakit: "assembly",
  imajinasi: "imagery",
  animasi: "animation",
  faq: "faq",
  pelajari: "reading",
  permainan: "game",
};

const PAGE_FAMILIES: Readonly<Record<string, Omit<ActivityFamily, "place">>> = {
  peta: { prefix: "map", category: "peta" },
  jelajah: { prefix: "catalog", category: "daftar_bab" },
  kamus: { prefix: "glossary", category: "kamus" },
  profil: { prefix: "profile", category: "profil" },
  tentang: { prefix: "about", category: "tentang" },
  bantuan: { prefix: "help", category: "bantuan" },
  privasi: { prefix: "privacy", category: "privasi" },
  ketentuan: { prefix: "terms", category: "ketentuan" },
  lisensi: { prefix: "licence", category: "lisensi" },
  "catatan-rilis": { prefix: "releases", category: "catatan_rilis" },
};
const HOME_FAMILY: ActivityFamily = {
  prefix: "home",
  category: "beranda",
  place: {},
};

const isFormatSlug = (slug: string): slug is FormatSlug => slug in LESSON_PREFIXES;

/** The family of one lesson form; its category is the form's own name, as in `belajar_cerpen`. */
export const lessonFamilyOf = (formatSlug: string, place: EventParams): ActivityFamily => {
  const prefix = isFormatSlug(formatSlug) ? LESSON_PREFIXES[formatSlug] : "lesson";
  return {
    prefix,
    category: `belajar_${formatSlug}`,
    place: { ...place, format: formatSlug },
  };
};

/** Reads the family from a page's address: /bagian/bab/topik/bentuk/ is a lesson, the rest are the pages above it. */
export const familyOfPath = (pathname: string): ActivityFamily => {
  const [part, chapter, topic, format] = compact(split(pathname, "/"));
  if (!part) return HOME_FAMILY;
  if (format) return lessonFamilyOf(format, { part, chapter, topic });
  if (topic)
    return {
      prefix: "topic",
      category: "daftar_isi_topik",
      place: { part, chapter, topic },
    };
  const pageFamily = PAGE_FAMILIES[part];
  return pageFamily ? { ...pageFamily, place: {} } : { prefix: "part", category: "bagian", place: { part } };
};
