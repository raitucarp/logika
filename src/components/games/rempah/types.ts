/**
 * Data shapes for "Jaring Pelabuhan Rempah". Every word the player reads
 * comes from `src/data/games/graf.json`; code only references keys.
 *
 * The harbours are the vertices V, the one-way seasonal lanes are the edges
 * E ⊆ V²: the pair ⟨a, b⟩ is a lane from a to b (and not back), ⟨a, a⟩ is a
 * harbour circuit (a loop).
 */

export type Tile = [number, number];

/** An ordered pair ⟨a, b⟩ of harbour names: a lane from a to b. */
export type Pair = [string, string];

export const GOODS = ["pala", "cengkih", "kayumanis", "lada"] as const;
export type Goods = (typeof GOODS)[number];

export interface HarbourSpec {
  /** Harbour name, also its in-world label and its name inside pairs. */
  readonly id: string;
  readonly at: Tile;
  /** Spice this harbour sells. */
  readonly goods?: Goods;
  /** First day the spice is ready (still drying before that). */
  readonly ready?: number;
  /** A spring: water barrels are refilled on arrival. */
  readonly spring?: boolean;
}

/** A seasonal lane: it can be sailed only on departure days `opens ≤ day < closes`. */
export interface SeasonSpec {
  readonly pair: Pair;
  readonly closes?: number;
  readonly opens?: number;
}

export interface OrderSpec {
  readonly goods: Goods;
  readonly to: string;
  /** No route can ever fulfil it: the right move is to report it. */
  readonly unreachable?: boolean;
}

/** Ledger → chart: the captain's ledger lists E, the player draws the lanes. */
export interface ChartSpec {
  /** Lanes already drawn on the chart. */
  readonly known?: Pair[];
  /** The ledger gives E as a rule instead of a list (e.g. "⟨x, y⟩ ∈ E bila x ≤ y"). */
  readonly rule?: string;
}

/** Chart → ledger: the chart is drawn, the player corrects the clerk's ledger. */
export interface WriteSpec {
  /** Candidate pairs on the ledger page, in reading order. */
  readonly cards: Pair[];
  /** Pairs the clerk already ticked (some wrong). */
  readonly draft: Pair[];
  /** Harbours the clerk left out of V. */
  readonly missing?: string[];
}

export interface Spec {
  /** Sea `[cols, rows]`; harbours stand on its tiles. */
  readonly size: Tile;
  readonly harbours: HarbourSpec[];
  /** The edge set E. */
  readonly lanes: Pair[];
  readonly seasons?: SeasonSpec[];
  readonly chart?: ChartSpec;
  readonly write?: WriteSpec;
  readonly start: string;
  /** Water barrels (also the most a spring refills to). */
  readonly water: number;
  /** Last day by which every order must be done. */
  readonly deadline: number;
  /** Fewest days for all orders (three stars need it). */
  readonly par: number;
  /** Harbour master's patience: wrong ledger work or reports cost one. */
  readonly warnings: number;
  readonly orders: OrderSpec[];
}

export type Phase = "chart" | "write" | "voyage";

export type { Labels } from "./labels";
