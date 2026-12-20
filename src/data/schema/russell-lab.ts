/** Wording + data for the bespoke labs of the "paradoks-russell" topic. */

export interface RussellCatalogSet {
  id: string;
  /** Everyday description (may hold inline `$…$`). */
  name: string;
  /** KaTeX for the set itself. */
  tex: string;
  selfMember: boolean;
  /** Why it does / does not contain itself (may hold inline `$…$`). */
  why: string;
}

export interface RussellCatalogConfiguration {
  eyebrow: string;
  title: string;
  intro: string;
  sets: RussellCatalogSet[];
  selfLabel: string;
  notSelfLabel: string;
  rightPrefix: string;
  wrongPrefix: string;
  progressLabel: string;
  collectionTitle: string;
  collectionTexPrefix: string;
  finalPrompt: string;
  finalCardTex: string;
  finalSelfNote: string;
  finalNotSelfNote: string;
  resetLabel: string;
}

export interface RussellMirrorConfiguration {
  eyebrow: string;
  title: string;
  intro: string;
  stageHint: string;
  idleTag: string;
  insideTag: string;
  outsideTag: string;
  flipTag: string;
  assumeInLabel: string;
  assumeOutLabel: string;
  chainIn: string[];
  chainOut: string[];
  nextLabel: string;
  resetLabel: string;
  idleNote: string;
  contradictionBadge: string;
  exploredPrefix: string;
  verdict: string;
}

export interface RussellHarborItem {
  id: string;
  tex: string;
  selfMember: boolean;
}

export interface RussellHarborConfiguration {
  eyebrow: string;
  title: string;
  intro: string;
  pool: RussellHarborItem[];
  defaultIds: string[];
  baseSetLabel: string;
  setNameTex: string;
  resultNameTex: string;
  formulaTex: string;
  passTag: string;
  blockTag: string;
  resultLabel: string;
  probeLabel: string;
  probeNextLabel: string;
  probeSteps: string[];
  safeBadge: string;
  resetLabel: string;
}

export interface RussellLabConfiguration {
  catalog: RussellCatalogConfiguration;
  mirror: RussellMirrorConfiguration;
  harbor: RussellHarborConfiguration;
}
