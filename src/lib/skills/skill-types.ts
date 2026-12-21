/** What one chapter teaches, as a passive tree: each skill is a title the reader earns. */

export type SkillLevel = "mengenali" | "menerapkan" | "menalar";

/** Node size on the tree, as in a game: small passives, notables, and one peak that crowns the chapter. */
export type SkillKind = "kecil" | "utama" | "puncak";

export interface SkillEvidence {
  readonly challenge?: string;
  /** `game-slug/level-id` */
  readonly gameLevels?: readonly string[];
  /** Glossary ids, practised in Ulang Ingat. */
  readonly reviewCards?: readonly string[];
}

export interface Skill {
  readonly id: string;
  /** The title the reader earns: "Kamu kini Penakluk Pusaran Mustahil". */
  readonly name: string;
  /** OpenLogic section id. */
  readonly section: string;
  readonly file: string;
  readonly level: SkillLevel;
  readonly kind: SkillKind;
  /** Every one of these must be owned first. */
  readonly requires: readonly string[];
  /** Any one of these opens the way, when present. */
  readonly requiresAny?: readonly string[];
  /** "Sekarang kamu bisa ..." */
  readonly label: string;
  readonly explanation: string;
  readonly jargon: string;
  readonly evidence: SkillEvidence;
}

export interface SkillGroup {
  /** The chapter's class title. */
  readonly name: string;
  readonly label: string;
  readonly summary: string;
}

export interface SkillChapter {
  readonly chapter: string;
  readonly group: SkillGroup;
  readonly skills: readonly Skill[];
}

/** How far the reader has come with one skill, from its section and its evidence. */
export type SkillOwnership = "belum-terbit" | "belum-disentuh" | "dibangun" | "dimiliki";

/** Where a skill stands on the tree: its ownership, read against its requirements. */
export type SkillStanding = "belum-terbit" | "belum-siap" | "siap" | "jalan-pintas" | "dibangun" | "dimiliki";

/** Everything the reader has done that can prove a skill. */
export interface SkillSignals {
  /** Mastery level (0–3) per OpenLogic section, 0 while unpublished. */
  readonly sectionLevelOf: (openLogicSectionId: string) => number;
  readonly isPublished: (openLogicSectionId: string) => boolean;
  readonly challengesSolved: ReadonlySet<string>;
  /** Best stars per game slug and level id. */
  readonly gameStars: Readonly<Record<string, Readonly<Record<string, number>>>>;
  /** Leitner box per glossary id. */
  readonly reviewBoxes: Readonly<Record<string, number>>;
}
