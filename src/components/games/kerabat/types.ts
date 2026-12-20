/**
 * Data shapes for "Kampung Sekerabat". Every word the player reads comes from
 * `src/data/games/relasi-ekuivalensi.json`; code only references keys.
 */

/** Two villagers (or two numbers) named by a testimony. */
export type Pair = [string, string];

/**
 * A kinship testimony: `kin` true says "a is kin of b" (⟨a, b⟩ ∈ R),
 * false says "a is not kin of b". `after` holds it back as news that
 * arrives once that many villagers have been housed.
 */
export interface Testimony {
  readonly first: string;
  readonly second: string;
  readonly kin: boolean;
  readonly after?: number;
}

/** A grouping proposed by a village clerk: one list of members per house. */
export interface Proposal {
  readonly by: string;
  readonly houses: string[][];
}

export interface Specification {
  /** The set A, in the order the villagers queue at the gate (numbers as strings in festival levels). */
  readonly villagers: string[];
  /** Kinship testimonies that generate the relation (kin levels). */
  readonly testimonies?: Testimony[];
  /** Festival levels: the relation is "same remainder when divided by n". */
  readonly modulus?: number;
  /** House plots across the village plaza (at most 5). */
  readonly plots: number;
  /** Roofs in the thatcher's stack: every new house takes one. */
  readonly roofs: number;
  /** Labour: moves of villagers who already live in a house. */
  readonly labor: number;
  /** Moves for three stars. */
  readonly targetMoves: number;
  /** Betel offerings: failed councils, wrong strikes and wrong judgements each cost one. */
  readonly chances: number;
  /** Every placement is judged at once (the rule is fully known). */
  readonly strict?: boolean;
  /** Before building, the player names the number of classes |A/R|. */
  readonly declare?: boolean;
  /** Villagers already at the gate when the level opens (default: all). */
  readonly queue?: number;
  /** Seconds between later arrivals. */
  readonly arrive?: number;
  /** The level is lost when more villagers wait at the gate. */
  readonly gateCap?: number;
  /** Seconds before dusk. */
  readonly time?: number;
  /** Audit levels: groupings to approve or to fault. */
  readonly proposals?: Proposal[];
}

/** Longest row of villagers in front of one house. */
export const HOUSE_CAP = 5;

export type { Labels } from "./labels";
