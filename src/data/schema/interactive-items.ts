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

export interface LabChallengeConfiguration {
  kicker: string;
  title: string;
  prompt?: string;
  options: LabChallengeOption[];
  challengeId: string;
  challengeTitle: string;
  successNote: string;
  wrongHint?: string;
}

export interface ExtensionLabItem {
  id: string;
  label: string;
  spice: string;
  color: string;
}

export interface ExtensionLabConfiguration {
  vesselEyebrow: string;
  vesselTitle: string;
  modeLabels: { spice: string; number: string };
  equalMessage: string;
  differentMessage: string;
  onlyInFirstPrefix: string;
  onlyInSecondPrefix: string;
  duplicateFlashMessage: string;
  vesselPrefix: string;
  vesselCaption: string;
  notesUnit: string;
  uniqueMembersLabel: string;
  shuffleLabel: string;
  duplicateLabel: string;
  clearTitle: string;
  emptyLabel: string;
  duplicateTag: string;
  togglePrompt: string;
  items: ExtensionLabItem[];
  sieve: {
    eyebrow: string;
    title: string;
    universe: number[];
    rules: { id: "perfect" | "lt4" | "even"; label: string }[];
    resultPrefix: string;
    perfectNote: string;
  };
}

export type AssemblyStageVariant =
  | "spice-tray"
  | "lotus-nest"
  | "bamboo-beads"
  | "twin-ponds"
  | "coordinate-bridge"
  | "mirror-vortex"
  | "three-objections"
  | "woven-mat"
  | "seven-badges"
  | "stepped-terrace"
  | "kin-village"
  | "spice-harbor"
  | "banyan-lineage"
  | "relation-loom"
  | "rice-mill"
  | "saman-row"
  | "batik-plot"
  | "lontara-ledger"
  | "sago-line"
  | "lighthouse-codes"
  | "betang-roll"
  | "salt-pans"
  | "herb-drawers"
  | "jalur-seats"
  | "kolintang-rows"
  | "carbide-cannons"
  | "palang-invites"
  | "begibung-trays"
  | "korakora-strait"
  | "sandeq-hull"
  | "musi-twin"
  | "sasando-strings"
  | "limboto-gauge"
  | "tongkonan-squares"
  | "kerinci-blend"
  | "muncar-ledger";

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
