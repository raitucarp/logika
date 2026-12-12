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
  id: string;
  at: Tile;
  /** Spice this harbour sells. */
  goods?: Goods;
  /** First day the spice is ready (still drying before that). */
  ready?: number;
  /** A spring: water barrels are refilled on arrival. */
  spring?: boolean;
}

/** A seasonal lane: it can be sailed only on departure days `opens ≤ day < closes`. */
export interface SeasonSpec {
  pair: Pair;
  closes?: number;
  opens?: number;
}

export interface OrderSpec {
  goods: Goods;
  to: string;
  /** No route can ever fulfil it: the right move is to report it. */
  unreachable?: boolean;
}

/** Ledger → chart: the captain's ledger lists E, the player draws the lanes. */
export interface ChartSpec {
  /** Lanes already drawn on the chart. */
  known?: Pair[];
  /** The ledger gives E as a rule instead of a list (e.g. "⟨x, y⟩ ∈ E bila x ≤ y"). */
  rule?: string;
}

/** Chart → ledger: the chart is drawn, the player corrects the clerk's ledger. */
export interface WriteSpec {
  /** Candidate pairs on the ledger page, in reading order. */
  cards: Pair[];
  /** Pairs the clerk already ticked (some wrong). */
  draft: Pair[];
  /** Harbours the clerk left out of V. */
  missing?: string[];
}

export interface Spec {
  /** Sea `[cols, rows]`; harbours stand on its tiles. */
  size: Tile;
  harbours: HarbourSpec[];
  /** The edge set E. */
  lanes: Pair[];
  seasons?: SeasonSpec[];
  chart?: ChartSpec;
  write?: WriteSpec;
  start: string;
  /** Water barrels (also the most a spring refills to). */
  water: number;
  /** Last day by which every order must be done. */
  deadline: number;
  /** Fewest days for all orders (three stars need it). */
  par: number;
  /** Harbour master's patience: wrong ledger work or reports cost one. */
  warnings: number;
  orders: OrderSpec[];
}

export type Phase = "chart" | "write" | "voyage";

export type { Labels } from "./labels";
