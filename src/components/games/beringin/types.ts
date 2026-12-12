/**
 * Data shapes for "Beringin Silsilah". Every word the player reads comes
 * from `src/data/games/pohon.json`; code only references keys.
 */

export type { Labels } from "./labels";

/** One knot of the tarombo: a person (or an address) with its true parent. */
export interface KnotSpec {
  id: string;
  /** In-world label (Unicode). Defaults to the id. */
  label?: string;
  /** The knot it grows from (null: the root, standing on the soil). */
  parent: string | null;
  /** Prune levels: extra twigs fused into this knot, from these knots. */
  extra?: string[];
  /** Prune levels: an aerial root of this (non-root) knot reaching the soil. */
  ground?: boolean;
}

/** Grow levels: graft every seed onto its parent; the card says who the parent is, or only the ancestors. */
export interface GrowSpec {
  cards: "parent" | "ancestors";
}

/** Address trees: {0,1}* ("binary") or ℕ* ("nat", shown up to three successors and "…"). */
export type Base = "binary" | "nat";

export interface SproutSpec {
  base: Base;
  /** Deepest address shown (deeper growth is hinted with "…"). */
  depth: number;
  /** Addresses (without the leading "s") the young banyan must carry. */
  orders: string[];
  /** Twigs the player may grow. */
  budget: number;
  /** Panel names of some addresses, e.g. `{ "12": "Raja Pahala" }`. */
  names?: Record<string, string>;
}

export type TaskSpec =
  | { kind: "successors" | "parent" | "below"; of: string }
  | { kind: "branches" }
  | { kind: "choose"; prompt: string[]; options: string[]; answer: number; notes: string[] };

/** A child seen from Bonar's knot: its symbol, the size of its subtree (or "cut"), and whether fog hides that size. */
export type KidSpec = [string, number | "inf" | "cut"] | [string, number | "inf" | "cut", "fog"];

export interface StepSpec {
  kids: KidSpec[];
}

export interface ClimbRound {
  /** "konig": climb every step; "wide": infinitely many children, all finite; "finite": a finite tree. */
  kind: "konig" | "wide" | "finite";
  base: Base;
  steps: StepSpec[];
}

export interface ClimbSpec {
  rounds: ClimbRound[];
  lanterns: number;
}

export interface Spec {
  /** The tarombo of grow, prune and task levels (address levels grow their own). */
  knots?: KnotSpec[];
  grow?: GrowSpec;
  sprout?: SproutSpec;
  /** Prune the wild growth first (extra twigs and aerial roots in `knots`). */
  prune?: boolean;
  tasks?: TaskSpec[];
  climb?: ClimbSpec;
  /** Ompung's blessings: every mistake costs one; the level is lost when they run out. */
  blessings: number;
  /** Most faults for three and for two stars (default `[0, 1]`). */
  stars?: [number, number];
}
