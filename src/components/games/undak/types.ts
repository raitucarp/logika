/**
 * Data shapes for "Tangga Candi Berundak". Every word the player reads comes
 * from `src/data/games/urutan.json`; code only references keys.
 */

export type { Labels } from "./labels";

/** How an elder's rule slip compares two stones: strictly below (<) or not above (≤). */
export type OtherRelation = "<" | "≤";

/** One slip on the lontar: `[x, rel, y]`, e.g. `["a", "<", "b"]`. */
export type RuleSpecification = [string, OtherRelation, string];

/** Where the order between the stones comes from. */
export const RELATIONS = ["list", "cards", "subset", "divides", "length", "prefix"] as const;
export type Relation = (typeof RELATIONS)[number];

/** The kind of order the elder demands (only a preorder lets two different stones be tied). */
export const KINDS = ["preorder", "partial", "linear", "strict", "strictLinear"] as const;
export type Kind = (typeof KINDS)[number];

export interface StoneSpecification {
  /** Short unique key (also the default in-world label). */
  readonly id: string;
  /** In-world label (Unicode), e.g. "{a,b}", "12", "01", "Λ". */
  readonly label?: string;
  /** Value the computed relations read: letters of a set, a number, a string. Defaults to `id`. */
  readonly value?: string;
  /** Cards rounds: ids of the stones that lie below this one in the staircase. */
  readonly card?: string[];
}

export interface RoundSpecification {
  /** Elder who brings the round. */
  readonly elder: string;
  readonly kind: Kind;
  readonly relation: Relation;
  readonly stones: StoneSpecification[];
  /** Explicit slips (relation "list"). */
  readonly rules?: RuleSpecification[];
  /** Lontar lines for computed relations (Unicode), with their hover note. */
  readonly law?: string[];
  readonly lawNote?: string;
  /** Most stones one terrace can hold. */
  readonly width: number;
  /** Terraces standing for this round (the most the player may use). */
  readonly terraces: number;
  /** "strip": burn the x ≤ x slips first (R ∖ Id); "close": add them after building (R ∪ Id). */
  readonly ledger?: "strip" | "close";
  /** In-world glyphs for the strict and the non-strict comparison (default `["<", "≤"]`). */
  readonly glyphs?: [string, string];
  /** Close rounds: wrong slips offered in the basket, `[x, y]` meaning x ≤ y. */
  readonly decoys?: [string, string][];
  /** Why striking the gong is right (rounds no punden can satisfy). */
  readonly why?: string;
  /** Why the round can be built after all (shown when the gong is struck wrongly). */
  readonly hint?: string;
}

export interface Specification {
  readonly rounds: RoundSpecification[];
  /** Elders' blessings: every refused stone, wrong slip or wrong gong costs one. */
  readonly blessings: number;
  /** Show which terraces accept the stone in hand and how placed stones compare with it. */
  readonly hints?: boolean;
  /** Seconds before sunset (optional). */
  readonly time?: number;
}
