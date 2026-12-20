/** Wording + data for the bespoke labs of the "schroder-bernstein" topic (quest "Kora-Kora Ternate Tidore"). */

import type { SchroederBernsteinChainsConfiguration } from "./schroder-lab-chains";
import type { SchroederBernsteinStraitConfiguration } from "./schroder-lab-strait";
import type { SchroederBernsteinPlannerConfiguration } from "./schroder-lab-planner";

export type { SchroederBernsteinChainKindLabels, SchroederBernsteinChainsConfiguration } from "./schroder-lab-chains";
export type { SchroederBernsteinStraitConfiguration } from "./schroder-lab-strait";

/**
 * A fleet (a set): "finite" holds the boats 1 … size; the endless ones are ℕ = {0, 1, 2, …}, ℤ⁺ = {1, 2, 3, …},
 * ℤ (listed 0, 1, −1, 2, −2, …), the even numbers {0, 2, 4, …}, and ℕ × ℕ (pairs ⟨n, m⟩ in zig-zag order).
 */
export type SchroederBernsteinFleetKind = "finite" | "nat" | "pos" | "int" | "evens" | "pairs";

export interface SchroederBernsteinFleet {
  kind: SchroederBernsteinFleetKind;
  /** "finite": how many boats. */
  size?: number;
}

/**
 * How a boat picks its berth across the strait. "same": x ↦ x; "scale": x ↦ k·x; "shift": x ↦ x + k; "negate":
 * x ↦ −x; "fold": z ↦ 2z (z > 0), k − 2z (z ≤ 0, k = 1 unless given); "pairLeft": n ↦ ⟨n, 0⟩; "pairDiag": n ↦ ⟨n, n⟩; "primePower":
 * ⟨n, m⟩ ↦ 2ⁿ·3ᵐ; "sumPair": ⟨n, m⟩ ↦ n + m; "absPlus": z ↦ |z| + 1; "halve": n ↦ ⌊n/2⌋; "table": boat i (1 … size)
 * goes to berth table[i − 1].
 */
export type SchroederBernsteinRuleKind =
  | "same"
  | "scale"
  | "shift"
  | "negate"
  | "fold"
  | "pairLeft"
  | "pairDiag"
  | "primePower"
  | "sumPair"
  | "absPlus"
  | "halve"
  | "table";

export interface SchroederBernsteinRule {
  kind: SchroederBernsteinRuleKind;
  /** "scale" / "shift" / "fold": the number k. */
  amount?: number;
  /** "table": the berth of boat 1, boat 2, … (finite fleets; the learner edits it). */
  table?: number[];
}

/** One way of berthing a fleet across the strait, offered on a chip. */
export interface SchroederBernsteinRuleOption {
  id: string;
  /** Chip label (inline `$…$`), e.g. `$f(n) = \\langle n, 0 \\rangle$`. */
  label: string;
  rule: SchroederBernsteinRule;
  /** Why the rule is (or is not) one-to-one, in everyday words (inline `$…$`). */
  why: string;
}

/** A pair of fleets the planner offers, with the berthings it knows each way. */
export interface SchroederBernsteinPairPreset {
  id: string;
  /** Chip label (inline `$…$`). */
  label: string;
  ternate: SchroederBernsteinFleet;
  tidore: SchroederBernsteinFleet;
  /** KaTeX names of the two sets, e.g. `\\mathbb{N}` and `\\mathbb{N} \\times \\mathbb{N}`. */
  ternateTex: string;
  tidoreTex: string;
  /** Ways Ternate's boats berth at Tidore (candidates for f : A → B), the first chosen at the start. */
  forth: SchroederBernsteinRuleOption[];
  /** Ways Tidore's boats berth at Ternate (candidates for g : B → A). */
  back: SchroederBernsteinRuleOption[];
  /** Boats (and berths) shown per harbour. */
  window: number;
  /** A line about this pair (inline `$…$`). */
  note: string;
}

/** A pair of fleets together with one berthing each way (both one-to-one), used by the chain explorer and the 3D strait. */
export interface SchroederBernsteinRoute {
  id: string;
  label: string;
  pairId: string;
  forthId: string;
  backId: string;
  /** What this route shows (inline `$…$`). */
  note: string;
}

/** Notation and names shared by every lab of the topic. */
export interface SchroederBernsteinNames {
  ternate: string;
  tidore: string;
  /** Mark after the last boat shown of an endless fleet. */
  moreMark: string;
  /** KaTeX of the theorem, e.g. `A \\preceq B \\text{ dan } B \\preceq A \\implies A \\approx B`. */
  theoremTex: string;
  pairs: SchroederBernsteinPairPreset[];
  routes: SchroederBernsteinRoute[];
}

export interface SchroderLabConfiguration {
  names: SchroederBernsteinNames;
  planner: SchroederBernsteinPlannerConfiguration;
  chains: SchroederBernsteinChainsConfiguration;
  strait: SchroederBernsteinStraitConfiguration;
}
