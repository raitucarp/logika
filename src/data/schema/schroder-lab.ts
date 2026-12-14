/** Wording + data for the bespoke labs of the "schroder-bernstein" topic (quest "Kora-Kora Ternate Tidore"). */

import type { SbnChainsConfig } from "./schroder-lab-chains";
import type { SbnStraitConfig } from "./schroder-lab-strait";

export type { SbnChainKindLabels, SbnChainsConfig } from "./schroder-lab-chains";
export type { SbnStraitConfig } from "./schroder-lab-strait";

/**
 * A fleet (a set): "finite" holds the boats 1 … size; the endless ones are ℕ = {0, 1, 2, …}, ℤ⁺ = {1, 2, 3, …},
 * ℤ (listed 0, 1, −1, 2, −2, …), the even numbers {0, 2, 4, …}, and ℕ × ℕ (pairs ⟨n, m⟩ in zig-zag order).
 */
export type SbnFleetKind = "finite" | "nat" | "pos" | "int" | "evens" | "pairs";

export interface SbnFleet {
  kind: SbnFleetKind;
  /** "finite": how many boats. */
  size?: number;
}

/**
 * How a boat picks its berth across the strait. "same": x ↦ x; "scale": x ↦ k·x; "shift": x ↦ x + k; "negate":
 * x ↦ −x; "fold": z ↦ 2z (z > 0), k − 2z (z ≤ 0, k = 1 unless given); "pairLeft": n ↦ ⟨n, 0⟩; "pairDiag": n ↦ ⟨n, n⟩; "primePower":
 * ⟨n, m⟩ ↦ 2ⁿ·3ᵐ; "sumPair": ⟨n, m⟩ ↦ n + m; "absPlus": z ↦ |z| + 1; "halve": n ↦ ⌊n/2⌋; "table": boat i (1 … size)
 * goes to berth table[i − 1].
 */
export type SbnRuleKind =
  | "same" | "scale" | "shift" | "negate" | "fold" | "pairLeft" | "pairDiag" | "primePower" | "sumPair" | "absPlus" | "halve" | "table";

export interface SbnRule {
  kind: SbnRuleKind;
  /** "scale" / "shift" / "fold": the number k. */
  k?: number;
  /** "table": the berth of boat 1, boat 2, … (finite fleets; the learner edits it). */
  table?: number[];
}

/** One way of berthing a fleet across the strait, offered on a chip. */
export interface SbnRuleOption {
  id: string;
  /** Chip label (inline `$…$`), e.g. `$f(n) = \\langle n, 0 \\rangle$`. */
  label: string;
  rule: SbnRule;
  /** Why the rule is (or is not) one-to-one, in everyday words (inline `$…$`). */
  why: string;
}

/** A pair of fleets the planner offers, with the berthings it knows each way. */
export interface SbnPairPreset {
  id: string;
  /** Chip label (inline `$…$`). */
  label: string;
  ternate: SbnFleet;
  tidore: SbnFleet;
  /** KaTeX names of the two sets, e.g. `\\mathbb{N}` and `\\mathbb{N} \\times \\mathbb{N}`. */
  ternateTex: string;
  tidoreTex: string;
  /** Ways Ternate's boats berth at Tidore (candidates for f : A → B), the first chosen at the start. */
  forth: SbnRuleOption[];
  /** Ways Tidore's boats berth at Ternate (candidates for g : B → A). */
  back: SbnRuleOption[];
  /** Boats (and berths) shown per harbour. */
  window: number;
  /** A line about this pair (inline `$…$`). */
  note: string;
}

/** A pair of fleets together with one berthing each way (both one-to-one), used by the chain explorer and the 3D strait. */
export interface SbnRoute {
  id: string;
  label: string;
  pairId: string;
  forthId: string;
  backId: string;
  /** What this route shows (inline `$…$`). */
  note: string;
}

/** Notation and names shared by every lab of the topic. */
export interface SbnNames {
  ternate: string;
  tidore: string;
  /** Mark after the last boat shown of an endless fleet. */
  moreMark: string;
  /** KaTeX of the theorem, e.g. `A \\preceq B \\text{ dan } B \\preceq A \\implies A \\approx B`. */
  theoremTex: string;
  pairs: SbnPairPreset[];
  routes: SbnRoute[];
}

/** Lab 1 · the two-way berth planner: pick (or, for small fleets, edit) a berthing each way and read the verdict. */
export interface SbnPlannerConfig {
  eyebrow: string;
  title: string;
  hint: string;
  startPair: string;
  pairsLabel: string;
  /** Slots `{{A}}`, `{{B}}` (KaTeX set names): heading of the choices for f, e.g. `$f \\colon {{A}} \\to {{B}}$`. */
  forthLabel: string;
  backLabel: string;
  /** Slot `{{set}}`: caption of a harbour row. */
  ternateRow: string;
  tidoreRow: string;
  /** Small fleets: clicking a boat moves it to the next berth. */
  editHint: string;
  resetLabel: string;
  /** Chip of a hand-edited berthing. */
  customLabel: string;
  /** Slot `{{name}}` (f or g): the berthing is one-to-one. */
  injectiveLine: string;
  /** Slots `{{name}}`, `{{a}}`, `{{b}}`, `{{target}}`: two boats share one berth. */
  collisionLine: string;
  /** Slots `{{harbour}}`, `{{list}}`: berths in view that no boat takes. */
  emptyLine: string;
  /** Slot `{{harbour}}`: every berth in view is taken. */
  fullLine: string;
  /** Slots `{{harbour}}`, `{{list}}`: berths in view taken by boats from beyond the view. */
  fromBeyondLine: string;
  /** Slots `{{A}}`, `{{B}}`: both one-to-one, so the fleets are the same size. */
  verdictBoth: string;
  /** Slots `{{A}}`, `{{B}}`: only f, only g, or neither is one-to-one. */
  verdictForth: string;
  verdictBack: string;
  verdictNone: string;
  /** The theorem is taken on trust for now. */
  trustNote: string;
  /** Slots `{{a}}`, `{{b}}`: the boats of a small fleet counted. */
  countLine: string;
  /** Counting agrees, and f by itself fills every berth. */
  countAgree: string;
  /** Counting differs: the bigger fleet cannot berth one-to-one in the smaller harbour. */
  countDiffer: string;
  emptyMark: string;
  beyondMark: string;
}

export interface SchroderLabConfig {
  names: SbnNames;
  planner: SbnPlannerConfig;
  chains: SbnChainsConfig;
  strait: SbnStraitConfig;
}
