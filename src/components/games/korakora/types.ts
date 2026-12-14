/**
 * Data shapes for "Kora-Kora Ternate Tidore". Every word the player reads
 * comes from `src/data/games/schroder-bernstein.json`; code only references keys.
 */

export type { Labels } from "./labels";

/**
 * A direction of berthing. "ab": Ternate's boats (set A) moor at Tidore's
 * berths (set B), a plan f: A → B. "ba": Tidore's boats moor at Ternate's
 * berths, a plan g: B → A.
 */
export type Side = "ab" | "ba";

/** Which island a boat or berth belongs to. */
export type Isle = "a" | "b";

/**
 * What the elements of a fleet are: "nat" ℕ, "pos" ℤ⁺, "int" ℤ, "even" the
 * even numbers, "pair" ℕ × ℕ ("n,m"), "sub" sets of numbers ("{0,1}", and
 * endless ones written with "…"), "names" boats of a finite fleet ("1", "p").
 */
export type SetKind = "nat" | "pos" | "int" | "even" | "pair" | "sub" | "names";

/** Berthing rules a card may carry (see `rulebook.ts`). */
export type RuleKey =
  | "id" | "neg" | "half" | "double" | "quad" | "odd" | "succ" | "pred"
  | "pairN0" | "pairPred" | "pairHalf" | "sum" | "prod" | "pow23" | "diff"
  | "abs" | "abs1" | "zigPos" | "zPair" | "zPairBad"
  | "single" | "empty" | "card" | "least" | "bin";

export interface FleetSpec {
  kind: SetKind;
  /** The drawn boats of the island, which are also the names of its berths, in quay order. */
  items: string[];
  /** Boat lengths 1–3 (default 1). */
  size?: number[];
  /** Berth lengths 1–3 (default 3): a boat fits when its length is at most the berth's. */
  berth?: number[];
  /** Fading ghost slots before and after the drawn items: the fleet goes on without end. */
  lead?: number;
  trail?: number;
  /** The set's symbol on the island sign, e.g. "ℕ × ℕ". */
  set: string;
}

/** The player berths boats by hand. `count` (an endless fleet): only the first boats. */
export interface PlanStep {
  kind: "plan";
  side: Side;
  /** Moorings already made when the step opens (source, berth), perhaps with a collision. */
  preset?: [string, string][];
  count?: number;
  /** Show the "impossible" plaque. */
  claim?: boolean;
  /** Fewest moves that finish the step (checked by the scratch solver). */
  par: number;
  say?: string;
}

/** A rule card: the rule, its sign, and why it works or fails for these fleets. */
export interface Card {
  rule: RuleKey;
  sign: string;
  why: string;
}

/** The player gives a rule for an endless fleet; the game sails the drawn boats by it. */
export interface RuleStep {
  kind: "rule";
  side: Side;
  cards: Card[];
  /** Show the "impossible" plaque; `impossible`: it is the right answer (with `claimWhy`). */
  claim?: boolean;
  impossible?: boolean;
  claimWhy?: string;
  /** Failed cards are explorations here, not mistakes. */
  explore?: boolean;
  say?: string;
}

export type Verdict = "eq" | "less" | "more";

/** The player names the verdict; `win` is said when it is right. */
export interface PutusStep {
  kind: "putus";
  answer: Verdict;
  win: string;
  say?: string;
}

/** Bonus: follow each asked Ternate boat's chain back across the strait and choose its partner. */
export interface ChainStep {
  kind: "chain";
  asks: string[];
  say?: string;
}

export type Step = PlanStep | RuleStep | PutusStep | ChainStep;

export interface Spec {
  a: FleetSpec;
  b: FleetSpec;
  /** Nona Ade's patience: every mistake costs one; the level is lost at zero. */
  trust: number;
  /** Wasted moves forgiven before stars drop. */
  slack?: number;
  /** Plans already sailed when the level opens (the bonus). */
  fixed?: Partial<Record<Side, RuleKey>>;
  steps: Step[];
}
