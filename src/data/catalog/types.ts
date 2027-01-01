export type FormatSlug =
  | "landing"
  | "interaktif"
  | "cerpen"
  | "fabel"
  | "puisi"
  | "ayat"
  | "sokrates"
  | "utas"
  | "aforisme"
  | "kesadaran"
  | "lagu"
  | "rakit"
  | "imajinasi"
  | "animasi"
  | "faq"
  | "pelajari"
  | "permainan";

export interface FormatDefinition {
  index: number;
  slug: FormatSlug;
  title: string;
  shortTitle: string;
  description: string;
  xp: number;
  minutes: number;
  category: "Pengantar" | "Kisah" | "Renungan" | "Eksperimen" | "Rujukan";
  tone: string;
  icon: string;
  gradient: string;
}

export interface SectionNode {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  /** The textbook's term for the topic, when the shown title is a friendlier one; used in search titles. */
  formalTitle?: string;
  /** The textbook's own phrasing, for topics whose shown title is already the formal one; shown under card titles. */
  term?: string;
  originalTitle: string;
  texPath: string;
  githubUrl: string;
  partSlug: string;
  chapterSlug: string;
  status: "live" | "coming-soon";
  summary: string;
  heroImage?: string;
  /** Per-format overrides for TOC card illustrations (falls back to conventions). */
  cardImages?: Partial<Record<FormatSlug, string>>;
  questName: string;
  /** Formats this topic does not offer yet: shown as "segera hadir", given no page, and left out of every count. */
  pendingFormats?: FormatSlug[];
  /**
   * Set while the topic's pictures are still being painted: its text is published in full as a "Pratinjau", and every
   * picture slot shows its part's hero instead of asking for a file that does not exist yet. A test removes the flag's
   * excuse once every picture the topic names is in place.
   */
  pendingImages?: true;
}

export interface ChapterNode {
  id: string;
  slug: string;
  title: string;
  originalTitle: string;
  partSlug: string;
  status: "live" | "coming-soon";
  description: string;
  sections: SectionNode[];
}

export interface PartNode {
  order: number;
  id: string;
  slug: string;
  title: string;
  originalTitle: string;
  realmName: string;
  biome: string;
  description: string;
  status: "live" | "coming-soon";
  chapterCount: number;
  sectionCount: number;
  heroImage?: string;
  chapters: ChapterNode[];
}
