export interface QuickDemoData {
  swapLabel: string;
  initialTex: string;
  swappedTex: string;
}

export interface LabChallengeOption {
  id: string;
  text: string;
  ok: boolean;
}

export interface LabChallengeConfig {
  kicker: string;
  title: string;
  prompt?: string;
  options: LabChallengeOption[];
  challengeId: string;
  challengeTitle: string;
  successNote: string;
  wrongHint?: string;
}

export interface ExtLabItem {
  id: string;
  label: string;
  spice: string;
  color: string;
}

export interface ExtLabConfig {
  vesselEyebrow: string;
  vesselTitle: string;
  modeLabels: { spice: string; number: string };
  equalMessage: string;
  diffMessage: string;
  onlyInAPrefix: string;
  onlyInBPrefix: string;
  dupFlashMessage: string;
  vesselPrefix: string;
  vesselCaption: string;
  notesUnit: string;
  uniqueMembersLabel: string;
  shuffleLabel: string;
  duplicateLabel: string;
  clearTitle: string;
  emptyLabel: string;
  dupTag: string;
  togglePrompt: string;
  items: ExtLabItem[];
  sieve: {
    eyebrow: string;
    title: string;
    universe: number[];
    rules: { id: "perfect" | "lt4" | "even"; label: string }[];
    resultPrefix: string;
    perfectNote: string;
  };
}

export interface SubsetsLabConfig {
  latticeEyebrow: string;
  latticeTitle: string;
  latticeHint: string;
  latticeInspectPrefix: string;
  selectionPrefix: string;
  instruction: string;
  powerEyebrow: string;
  powerTitle: string;
  baseSymbols: string[];
  baseSetPrefix: string;
  memberUnit: string;
  powerSetMiddle: string;
  subsetSuffix: string;
  sizeSuffix: string;
  newTagPrefix: string;
}

export interface ImportantSetsSample {
  id: string;
  label: string;
  tex: string;
  inN: boolean;
  inZ: boolean;
  inQ: boolean;
  inR: boolean;
  note: string;
}

export interface ImportantSetsLabConfig {
  layersEyebrow: string;
  layersTitle: string;
  pickHint: string;
  samples: ImportantSetsSample[];
  rings: { id: "inN" | "inZ" | "inQ" | "inR"; sym: string; label: string; color: string }[];
  loomEyebrow: string;
  loomTitle: string;
  loomHint: string;
  addZeroLabel: string;
  addOneLabel: string;
  popLabel: string;
  clearLabel: string;
  currentPrefix: string;
  emptyStringLabel: string;
}

export interface UnionsLabConfig {
  vennEyebrow: string;
  vennTitle: string;
  disjointBadge: string;
  universe: string[];
  setALabel: string;
  setBLabel: string;
  cards: { union: string; intersection: string; diffAB: string; diffBA: string };
  familyEyebrow: string;
  familyTitle: string;
  familyUniverse: string[];
  boxPrefix: string;
  boxSuffix: string;
  bigUnionLabel: string;
  bigInterLabel: string;
}

export type AssemblyStageVariant =
  | "spice-tray" | "lotus-nest" | "bamboo-beads" | "twin-ponds"
  | "coordinate-bridge" | "mirror-vortex" | "three-objections"
  | "woven-mat" | "seven-badges" | "stepped-terrace"
  | "kin-village" | "spice-harbor" | "banyan-lineage" | "relation-loom"
  | "rice-mill" | "saman-row" | "batik-plot" | "lontara-ledger" | "sago-line" | "lighthouse-codes" | "betang-roll" | "salt-pans" | "herb-drawers" | "jalur-seats" | "kolintang-rows" | "carbide-cannons" | "palang-invites" | "begibung-trays" | "korakora-strait" | "sandeq-hull" | "musi-twin" | "sasando-strings" | "limboto-gauge" | "tongkonan-squares" | "kerinci-blend" | "muncar-ledger";

export interface AssemblyPart3D {
  stepNumber: number;
  label: string;
}

export interface AnimationSceneData {
  badge: string;
  formulaTag: string;
  caption: string;
  heading?: string;
  items?: string[];
}

export interface SourceExcerptItem {
  heading: string;
  text: string;
  formula?: string;
}
