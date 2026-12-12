import type { TokenKind } from "../engine";

/**
 * Data shapes for "Pasar Tujuh Tanda". Every word the player reads comes from
 * `src/data/games/sifat-khusus-relasi.json`; code only references keys.
 */

export type Tile = [number, number];

/** A one-way trade ribbon from stall `x` to stall `y` (a loop when x = y): the pair ⟨x, y⟩ ∈ R. */
export type Edge = [string, string];

/** The seven badges ("tanda") a relation R ⊆ A² can earn. */
export const PROPS = ["reflexive", "irreflexive", "symmetric", "antisymmetric", "asymmetric", "transitive", "connected"] as const;
export type Prop = (typeof PROPS)[number];

export interface StallSpec {
  /** Single letter, also the in-world name, e.g. "a". */
  id: string;
  kind: TokenKind;
  /** Tile of the stall's raft on the water. */
  at: Tile;
}

export interface ContractSpec {
  merchant: string;
  /** Badges the relation must have (true) or must not have (false). */
  badges: Partial<Record<Prop, boolean>>;
  /** Ribbons on the spool: the most player ribbons on the water at once. */
  budget: number;
  /** Fewest ribbons that fulfil the contract (three stars need it). */
  par: number;
  /** Gold guild ribbons that cannot be removed (not counted against the budget). */
  fixed?: Edge[];
  /** Ribbons a previous merchant left on the water (removable, counted). */
  start?: Edge[];
  /** Ribbons the harbour master forbids. */
  banned?: Edge[];
  /** The merchant pays only for the thriftiest network: exactly `par` ribbons. */
  exact?: boolean;
  /** No relation can meet it: the right move is to reject it. */
  impossible?: boolean;
  /** Why rejecting it is right (impossible contracts). */
  why?: string;
  /** Why it can be met after all (shown when it is rejected wrongly). */
  hint?: string;
}

export interface Spec {
  /** Water basin `[cols, rows]`; stalls stand on its tiles. */
  size: Tile;
  stalls: StallSpec[];
  /** Merchants come one after another with their contracts. */
  contracts: ContractSpec[];
  /** Stamp ink: every failed inspection or wrong rejection costs one. */
  checks: number;
  /** Show faint ribbons for the obligations of demanded badges. */
  hints?: boolean;
  /** Seconds before sunset closes the market (optional). */
  time?: number;
}

export type BadgeKind = "name" | "glyph" | "def" | "fail" | "deny";
type BadgeKeys<K extends BadgeKind> = Record<`${K}${Capitalize<Prop>}`, string>;

/** Per badge: in-world name, glyph, definition (hover), counter-example (missing) and denial (forbidden but present). */
export type BadgeLabels = BadgeKeys<"name"> & BadgeKeys<"glyph"> & BadgeKeys<"def"> & BadgeKeys<"fail"> & BadgeKeys<"deny">;

export interface Labels extends BadgeLabels {
  hudRibbons: string;
  hudChecks: string;
  hudContract: string;
  hudThrift: string;
  hudTime: string;
  hudFrom: string;
  none: string;
  checkSign: string;
  rejectSign: string;
  contractHead: string;
  exactLine: string;
  bannedLine: string;
  tagMust: string;
  tagMustNot: string;
  stampPass: string;
  stampFail: string;
  bannedMark: string;
  listJoin: string;
  partJoin: string;
  introMust: string;
  introNot: string;
  toastIntro: string;
  toastFrom: string;
  toastAdd: string;
  toastAddLoop: string;
  toastRemove: string;
  toastFixed: string;
  toastBanned: string;
  toastNoRibbon: string;
  toastUndoEmpty: string;
  toastPass: string;
  toastExact: string;
  asymLoop: string;
  transLoop: string;
  rejectRight: string;
  rejectWrong: string;
  floatPass: string;
  floatFail: string;
  floatReject: string;
  winNote: string;
  loseChecks: string;
  loseTime: string;
}
