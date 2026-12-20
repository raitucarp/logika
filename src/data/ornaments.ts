import { getLiveSections, type FormatSlug } from "./catalog";
import type { SectionNode } from "./catalog/types";

/** The formats that open with an ornament instead of a picture of the topic itself. */
const ORNAMENT_NAMES = {
  sokrates: "sokrates-agora",
  utas: "utas-sparks",
  ayat: "ayat-scroll",
  aforisme: "aforisme-prism",
  kesadaran: "kesadaran-waves",
  faq: "faq-compass",
  pelajari: "pelajari-codex",
} as const satisfies Partial<Record<FormatSlug, string>>;

export type OrnamentFormat = keyof typeof ORNAMENT_NAMES;

/** Chapters drawn with ornaments of their own; a newer chapter uses the general set until it has some. */
const ILLUSTRATED_CHAPTERS: ReadonlySet<string> = new Set([
  "himpunan",
  "relasi",
  "fungsi",
  "ukuran-himpunan",
  "aritmetisasi",
]);

const ORNAMENTS_FOLDER = "/images/ornaments";

const createSlugPair = ({ slug, chapterSlug }: SectionNode): [string, string] => [slug, chapterSlug];
const CHAPTER_OF_TOPIC: ReadonlyMap<string, string> = new Map(getLiveSections().map(createSlugPair));

export const ORNAMENT_FORMATS = Object.keys(ORNAMENT_NAMES) as OrnamentFormat[];

export const isOrnamentFormat = (format: FormatSlug): format is OrnamentFormat => format in ORNAMENT_NAMES;

/** The ornament a format of a topic opens with, in the style of the topic's chapter. */
export function topicOrnament(topicSlug: string, format: OrnamentFormat): string {
  const { [format]: ornamentName } = ORNAMENT_NAMES;
  const chapterSlug = CHAPTER_OF_TOPIC.get(topicSlug);
  const hasOwnSet = chapterSlug !== undefined && ILLUSTRATED_CHAPTERS.has(chapterSlug);
  const folder = hasOwnSet ? `${ORNAMENTS_FOLDER}/${chapterSlug}` : ORNAMENTS_FOLDER;
  return `${folder}/${ornamentName}.webp`;
}
