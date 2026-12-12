/** Wording + data for the bespoke labs of the "renungan-relasi" topic. */

export interface ReflEncodingConfig {
  eyebrow: string;
  title: string;
  intro: string;
  /** A small slice of the natural numbers; every pair n < m from it can be picked. */
  numbers: number[];
  /** Pairs switched on at the start, written as "n-m". */
  defaultPairs: string[];
  pickLabel: string;
  kuratowskiTitle: string;
  kuratowskiRuleTex: string;
  kuratowskiDecodeHint: string;
  swappedTitle: string;
  swappedRuleTex: string;
  swappedDecodeHint: string;
  crossReadPrefix: string;
  crossReadVerdict: string;
  readingTitle: string;
  sameReadingNote: string;
  differentBanner: string;
  equalBanner: string;
  sharedLabel: string;
  emptyNote: string;
  choosePrompt: string;
  chooseRLabel: string;
  chooseSLabel: string;
  chooseVerdict: string;
  resetLabel: string;
}

export interface ReflSetItem {
  id: string;
  /** KaTeX for the set. */
  tex: string;
  /** Ids of the universe items that are members of this set. */
  members: string[];
}

export interface ReflWildStep {
  text: string;
  /** KaTeX added to the ledger at this step. */
  tex: string;
}

export interface ReflMembershipConfig {
  eyebrow: string;
  title: string;
  intro: string;
  universe: ReflSetItem[];
  defaultIds: string[];
  fenceLabel: string;
  fenceFormulaTex: string;
  gridTitle: string;
  gridCornerTex: string;
  pairsTitle: string;
  pairsNameTex: string;
  emptyFenceNote: string;
  safeBadge: string;
  wildTitle: string;
  wildIntro: string;
  wildFormulaTex: string;
  wildSteps: ReflWildStep[];
  wildStartLabel: string;
  wildNextLabel: string;
  wildBadge: string;
  wildVerdict: string;
  resetLabel: string;
}

export type ReflTileKind = "name" | "predicate";

export interface ReflTile {
  id: string;
  /** Shown on the tile button (may hold inline `$…$`). */
  label: string;
  /** Plain text painted on the 3D tile (no `$`). */
  spriteText: string;
  kind: ReflTileKind;
}

export interface ReflPreset {
  id: string;
  label: string;
  tileIds: string[];
}

export type ReflRowStatus = "empty" | "names" | "sentence" | "broken";

export interface ReflSentenceConfig {
  eyebrow: string;
  title: string;
  intro: string;
  stageHint: string;
  tiles: ReflTile[];
  presets: ReflPreset[];
  maxTiles: number;
  paletteLabel: string;
  presetLabel: string;
  rowLabel: string;
  emptyRow: string;
  nameTag: string;
  predicateTag: string;
  statusTags: Record<ReflRowStatus, string>;
  verdicts: Record<ReflRowStatus, string>;
  removeHint: string;
  clearLabel: string;
}

export interface ReflectionsLabConfig {
  encodings: ReflEncodingConfig;
  membership: ReflMembershipConfig;
  sentence: ReflSentenceConfig;
}
