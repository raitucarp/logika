/**
 * Data shapes for "Bengkel Penenun Relasi". Every word the player reads comes
 * from `src/data/games/operasi-relasi.json`; code only references keys.
 */

export type { Labels } from "./labels";

/** A thread from peg x to peg y: the pair ⟨x, y⟩ (a loop when x = y). */
export type PairSpecification = [string, string];

/** Palette inks a spool may be wound with. */
export type Ink = "soga" | "ink" | "nila" | "gold" | "sage" | "clay" | "paper";

export interface PegSpecification {
  /** Unique key (also the in-world label unless `label` is given), e.g. "a" or "-1". */
  readonly id: string;
  /** In-world label (Unicode), e.g. "−1". */
  readonly label?: string;
  /** Full name for hover notes, e.g. "Ajibata". */
  readonly name?: string;
}

export interface SpoolSpecification {
  /** Short name on the rack and in formulas, e.g. "P", "Q", "S", "Id". */
  readonly id: string;
  readonly ink: Ink;
  /** What the spool stands for (hover note), e.g. "kapal pagi". */
  readonly note: string;
  readonly pairs?: PairSpecification[];
  /** The identity relation Id on the board's pegs (pairs are computed). */
  readonly identity?: boolean;
}

export interface BoardSpecification {
  /** "ring": pegs around the board (the four jetties); "row": a numbered peg row. */
  readonly layout: "ring" | "row";
  readonly pegs: PegSpecification[];
  readonly spools: SpoolSpecification[];
}

/**
 * Tool stations of an order: "balik" (R⁻¹), "pangkas" (R↾A), "sorot" (R[A]),
 * and "sambung:X" (R | X), "gabung:X" (R ∪ X), "buang:X" (R ∖ X) with spool X.
 */
export type ToolCode = string;

export interface TargetSpecification {
  /** The relation the customer wants (a set of threads)... */
  readonly pairs?: PairSpecification[];
  /** ...or a set of pegs (an application R[A]). */
  readonly set?: string[];
}

export interface OrderSpecification {
  readonly customer: string;
  /** Short card title. */
  readonly title: string;
  /** The customer's request in words (intro and hover note). */
  readonly ask: string;
  /** Key of the level's board. */
  readonly board: string;
  /** Spools on the rack (default: every spool of the board). */
  readonly spools?: string[];
  /** Spool already on the workbench when the order starts (default: an empty bench). */
  readonly start?: string;
  readonly tools: ToolCode[];
  /** "closure": splice powers Rⁿ⁺¹ = Rⁿ | R onto a cloth that keeps their union. */
  readonly mode?: "craft" | "closure";
  readonly target: TargetSpecification;
  /** Unicode formula of the order (shown on the card when the level gives hints). */
  readonly formula: string;
  /** Shown when a wrong product is delivered. */
  readonly hint: string;
  /** Tool uses of the thriftiest recipe (three stars need it). */
  readonly par: number;
}

export interface Specification {
  readonly boards: Record<string, BoardSpecification>;
  readonly orders: OrderSpecification[];
  /** Thread budget: every tool use costs one, every mistake two. */
  readonly threads: number;
  /** Show the formula of every order on its card. */
  readonly hints?: boolean;
  /** Seconds before the workshop closes (optional). */
  readonly time?: number;
}
