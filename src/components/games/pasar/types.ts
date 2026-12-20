import type { TokenKind } from "../engine";

/**
 * Data shapes for "Pasar Tujuh Tanda". Every word the player reads comes from
 * `src/data/games/sifat-khusus-relasi.json`; code only references keys.
 */

export type Tile = [number, number];

/** A one-way trade ribbon from stall `x` to stall `y` (a loop when x = y): the pair ⟨x, y⟩ ∈ R. */
export type Edge = [string, string];

/** The seven badges ("tanda") a relation R ⊆ A² can earn. */
export const PROPS = [
  "reflexive",
  "irreflexive",
  "symmetric",
  "antisymmetric",
  "asymmetric",
  "transitive",
  "connected",
] as const;
export type Prop = (typeof PROPS)[number];

export interface StallSpecification {
  /** Single letter, also the in-world name, e.g. "a". */
  readonly id: string;
  readonly kind: TokenKind;
  /** Tile of the stall's raft on the water. */
  readonly at: Tile;
}

export interface ContractSpecification {
  readonly merchant: string;
  /** Badges the relation must have (true) or must not have (false). */
  readonly badges: Partial<Record<Prop, boolean>>;
  /** Ribbons on the spool: the most player ribbons on the water at once. */
  readonly budget: number;
  /** Fewest ribbons that fulfil the contract (three stars need it). */
  readonly targetRibbons: number;
  /** Gold guild ribbons that cannot be removed (not counted against the budget). */
  readonly fixed?: Edge[];
  /** Ribbons a previous merchant left on the water (removable, counted). */
  readonly start?: Edge[];
  /** Ribbons the harbour master forbids. */
  readonly banned?: Edge[];
  /** The merchant pays only for the thriftiest network: exactly `par` ribbons. */
  readonly exact?: boolean;
  /** No relation can meet it: the right move is to reject it. */
  readonly impossible?: boolean;
  /** Why rejecting it is right (impossible contracts). */
  readonly why?: string;
  /** Why it can be met after all (shown when it is rejected wrongly). */
  readonly hint?: string;
}

export interface Specification {
  /** Water basin `[cols, rows]`; stalls stand on its tiles. */
  readonly size: Tile;
  readonly stalls: StallSpecification[];
  /** Merchants come one after another with their contracts. */
  readonly contracts: ContractSpecification[];
  /** Stamp ink: every failed inspection or wrong rejection costs one. */
  readonly checks: number;
  /** Show faint ribbons for the obligations of demanded badges. */
  readonly hints?: boolean;
  /** Seconds before sunset closes the market (optional). */
  readonly time?: number;
}

export type BadgeKind = "name" | "glyph" | "def" | "fail" | "deny";
type BadgeKeys<Key extends BadgeKind> = Record<`${Key}${Capitalize<Prop>}`, string>;

/** Per badge: in-world name, glyph, definition (hover), counter-example (missing) and denial (forbidden but present). */
export type BadgeLabels = BadgeKeys<"name"> &
  BadgeKeys<"glyph"> &
  BadgeKeys<"def"> &
  BadgeKeys<"fail"> &
  BadgeKeys<"deny">;

export interface Labels extends BadgeLabels {
  readonly hudRibbons: string;
  readonly hudChecks: string;
  readonly hudContract: string;
  readonly hudThrift: string;
  readonly hudTime: string;
  readonly hudFrom: string;
  readonly none: string;
  readonly checkSign: string;
  readonly rejectSign: string;
  readonly contractHead: string;
  readonly exactLine: string;
  readonly bannedLine: string;
  readonly tagMust: string;
  readonly tagMustNot: string;
  readonly stampPass: string;
  readonly stampFail: string;
  readonly bannedMark: string;
  readonly listJoin: string;
  readonly partJoin: string;
  readonly introMust: string;
  readonly introNot: string;
  readonly toastIntro: string;
  readonly toastFrom: string;
  readonly toastAdd: string;
  readonly toastAddLoop: string;
  readonly toastRemove: string;
  readonly toastFixed: string;
  readonly toastBanned: string;
  readonly toastNoRibbon: string;
  readonly toastUndoEmpty: string;
  readonly toastPass: string;
  readonly toastExact: string;
  readonly asymmetricLoop: string;
  readonly transitiveLoop: string;
  readonly rejectRight: string;
  readonly rejectWrong: string;
  readonly floatPass: string;
  readonly floatFail: string;
  readonly floatReject: string;
  readonly winNote: string;
  readonly loseChecks: string;
  readonly loseTime: string;
}
