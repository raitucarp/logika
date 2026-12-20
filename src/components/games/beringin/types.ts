/**
 * Data shapes for "Beringin Silsilah". Every word the player reads comes
 * from `src/data/games/pohon.json`; code only references keys.
 */

export type { Labels } from "./labels";

/** One knot of the tarombo: a person (or an address) with its true parent. */
export interface KnotSpecification {
  readonly id: string;
  /** In-world label (Unicode). Defaults to the id. */
  readonly label?: string;
  /** The knot it grows from (null: the root, standing on the soil). */
  readonly parent: string | null;
  /** Prune levels: extra twigs fused into this knot, from these knots. */
  readonly extra?: string[];
  /** Prune levels: an aerial root of this (non-root) knot reaching the soil. */
  readonly ground?: boolean;
}

/** Grow levels: graft every seed onto its parent; the card says who the parent is, or only the ancestors. */
export interface GrowSpecification {
  readonly cards: "parent" | "ancestors";
}

/** Address trees: {0,1}* ("binary") or ℕ* ("nat", shown up to three successors and "…"). */
export type Base = "binary" | "nat";

export interface SproutSpecification {
  readonly base: Base;
  /** Deepest address shown (deeper growth is hinted with "…"). */
  readonly depth: number;
  /** Addresses (without the leading "s") the young banyan must carry. */
  readonly orders: string[];
  /** Twigs the player may grow. */
  readonly budget: number;
  /** Panel names of some addresses, e.g. `{ "12": "Raja Pahala" }`. */
  readonly names?: Record<string, string>;
}

export type TaskSpecification =
  | { readonly kind: "successors" | "parent" | "below"; readonly of: string }
  | { readonly kind: "branches" }
  | {
      readonly kind: "choose";
      readonly prompt: string[];
      readonly options: string[];
      readonly answer: number;
      readonly notes: string[];
    };

/** A child seen from Bonar's knot: its symbol, the size of its subtree (or "cut"), and whether fog hides that size. */
export type KidSpecification = [string, number | "inf" | "cut"] | [string, number | "inf" | "cut", "fog"];

export interface StepSpecification {
  readonly kids: KidSpecification[];
}

export interface ClimbRound {
  /** "konig": climb every step; "wide": infinitely many children, all finite; "finite": a finite tree. */
  readonly kind: "konig" | "wide" | "finite";
  readonly base: Base;
  readonly steps: StepSpecification[];
}

export interface ClimbSpecification {
  readonly rounds: ClimbRound[];
  readonly lanterns: number;
}

export interface Specification {
  /** The tarombo of grow, prune and task levels (address levels grow their own). */
  readonly knots?: KnotSpecification[];
  readonly grow?: GrowSpecification;
  readonly sprout?: SproutSpecification;
  /** Prune the wild growth first (extra twigs and aerial roots in `knots`). */
  readonly prune?: boolean;
  readonly tasks?: TaskSpecification[];
  readonly climb?: ClimbSpecification;
  /** Ompung's blessings: every mistake costs one; the level is lost when they run out. */
  readonly blessings: number;
  /** Most faults for three and for two stars (default `[0, 1]`). */
  readonly stars?: [number, number];
}
