/** Wording + data for the bespoke labs of the "renungan-relasi" topic. */

export interface ReflexiveEncodingConfiguration {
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
  chooseFirstRelationLabel: string;
  chooseSecondRelationLabel: string;
  chooseVerdict: string;
  resetLabel: string;
}

export interface ReflexiveSetItem {
  id: string;
  /** KaTeX for the set. */
  tex: string;
  /** Ids of the universe items that are members of this set. */
  members: string[];
}

export interface ReflexiveWildStep {
  text: string;
  /** KaTeX added to the ledger at this step. */
  tex: string;
}

export interface ReflexiveMembershipConfiguration {
  eyebrow: string;
  title: string;
  intro: string;
  universe: ReflexiveSetItem[];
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
  wildSteps: ReflexiveWildStep[];
  wildStartLabel: string;
  wildNextLabel: string;
  wildBadge: string;
  wildVerdict: string;
  resetLabel: string;
}

export type ReflexiveTileKind = "name" | "predicate";

export interface ReflexiveTile {
  id: string;
  /** Shown on the tile button (may hold inline `$…$`). */
  label: string;
  /** Plain text painted on the 3D tile (no `$`). */
  spriteText: string;
  kind: ReflexiveTileKind;
}

export interface ReflexivePreset {
  id: string;
  label: string;
  tileIds: string[];
}

export type ReflexiveRowStatus = "empty" | "names" | "sentence" | "broken";

export interface ReflexiveSentenceConfiguration {
  eyebrow: string;
  title: string;
  intro: string;
  stageHint: string;
  tiles: ReflexiveTile[];
  presets: ReflexivePreset[];
  maxTiles: number;
  paletteLabel: string;
  presetLabel: string;
  rowLabel: string;
  emptyRow: string;
  nameTag: string;
  predicateTag: string;
  statusTags: Record<ReflexiveRowStatus, string>;
  verdicts: Record<ReflexiveRowStatus, string>;
  removeHint: string;
  clearLabel: string;
}

export interface ReflectionsLabConfiguration {
  encodings: ReflexiveEncodingConfiguration;
  membership: ReflexiveMembershipConfiguration;
  sentence: ReflexiveSentenceConfiguration;
}
