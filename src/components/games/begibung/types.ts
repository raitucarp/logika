/**
 * Data shapes for "Dulang Begibung Sasak". Every word the player reads comes
 * from `src/data/games/sama-banyak.json`; code only references keys.
 */

export type { Labels, RuleWords } from "./labels";

/** What stands in a row: diners, plates, finger bowls, trays, food covers, seat mats or list turns. */
export type ItemKind = "tamu" | "piring" | "kobokan" | "dulang" | "tudung" | "tikar" | "giliran";

/** One thing in a finite row. `of` names the member it stands for (repeats in a list share it). */
export interface Item {
  id: string;
  text: string;
  of?: string;
  /** Tray the item belongs to (two trays side by side are drawn apart). */
  group?: number;
  /** A woman (kerudung); men wear a sapuk head cloth. */
  she?: boolean;
}

/** A finite row; `endless` rows are the visible start of a row that goes on (fading, "…"). */
export interface Row {
  kind: ItemKind;
  sign: string;
  items: Item[];
  endless?: boolean;
}

/** A link written as [id in the upper row, id in the lower row]. */
export type Pair = [string, string];

/**
 * Link two rows one to one, then Sajikan (a bijection) or Tak sama (one side
 * is used up while the other has some left). `own`: every diner goes to its
 * own place (the identity). `flip`: the arrows must be turned (the inverse)
 * before serving; `asks` follow serving. `carry`: links of the earlier steps
 * stay (two trays joined).
 */
export interface PasangStep {
  kind: "pasang";
  rows: [Row, Row];
  given?: Pair[];
  lock?: boolean;
  carry?: boolean;
  own?: boolean;
  flip?: boolean;
  asks?: string[];
  call?: string;
  /** Toast when the step is done (defaults to the general one). */
  done?: string;
}

/**
 * Three rows: link the upper board and the lower board, press Sambung, then
 * link the top row straight to the bottom row (the composition). `list`: the
 * top row is a list (several turns may name one member). `chained`: both
 * boards are given and the step starts at the straight links.
 */
export interface RantaiStep {
  kind: "rantai";
  rows: [Row, Row, Row];
  given?: Pair[];
  lock?: boolean;
  list?: boolean;
  chained?: boolean;
  call?: string;
  done?: string;
}

/** Endless sets of whole numbers. */
export type SetKey = "zpos" | "nat" | "even" | "odd" | "int";

/** Candidate rules on the cards. */
export type RuleKey =
  | "sama"
  | "kurang1"
  | "tambah1"
  | "dua"
  | "duaTambah1"
  | "duaKurang1"
  | "duaTambah2"
  | "separuh"
  | "selang"
  | "selangKeliru"
  | "negatif";

export interface SetRow {
  set: SetKey;
  kind: ItemKind;
  sign: string;
}

/** A position Amaq Jamil or Baiq Nur names: its partner must be typed (or the rule declared failed). */
export interface Check {
  side: "top" | "bottom";
  n: number;
  who: "amaq" | "nur";
}

/** A rule card; `why` is the general reason told when the rule holds. */
export interface Card {
  rule: RuleKey;
  why?: string;
}

/** Endless rows: pick a rule card, check positions on the keypad, Sajikan, then answer the checks. */
export interface AturanStep {
  kind: "aturan";
  rows: [SetRow, SetRow];
  cards: Card[];
  checks: Check[];
  call?: string;
}

export type Step = PasangStep | RantaiStep | AturanStep;

export interface Spec {
  /** Inaq Sinah's patience: every mistake costs one; the level is lost at zero. */
  patience: number;
  /** Seconds of play at which Amaq Jamil offers to count. */
  tempt?: number[];
  steps: Step[];
}
