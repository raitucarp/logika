/**
 * Data shapes for "Kamus Bolak-Balik Lontara". Every word the player reads
 * comes from `src/data/games/invers-fungsi.json`; code only references keys.
 */

export type { Labels } from "./labels";

/**
 * What a letter asks of the reverse dictionary g. "kiri": every sign comes
 * home, g(f(x)) = x (a left inverse). "kanan": every spelling comes home,
 * f(g(y)) = y (a right inverse). "dua": both at once (the inverse f⁻¹).
 */
export type DemandKind = "kiri" | "kanan" | "dua";

/** The reverse dictionary g: spelling id → sign id (entries may still be empty). */
export type Dictionary = Record<string, string>;

export interface RoundSpecification {
  readonly demand: DemandKind;
  /** Ask for another dictionary that also meets the demand: it must differ from the one the letter opens with. */
  readonly lain?: boolean;
  /** After it passes, compare the dictionary with the one the previous letter ended with (left = right). */
  readonly compare?: boolean;
  /** The line of whoever brings the letter, read when it opens. */
  readonly call: string;
  /** Signs on the rack, left to right (the domain A). */
  readonly signs: string[];
  /** Spellings on the floor mat, left to right (the codomain B). */
  readonly spellings: string[];
  /** The translation table f: sign id → spelling id. */
  readonly table: Record<string, string>;
  /** Opening reverse dictionary; "keep" carries the previous letter's entries for spellings still here. */
  readonly start?: Dictionary | "keep";
  /** The letter itself, shown on the desk: sign ids (kiri, dua) or spelling ids (kanan). */
  readonly letter?: string[];
  /** The sign rack is shifted this many places to the right (numbered leaves line up with their numbers). */
  readonly shift?: number;
  /** The rows go on past what is shown: on the right only, or on both sides. */
  readonly endless?: "right" | "both";
}

export interface Specification {
  /** Tinta: every failed test, wrong "Mustahil" or missed tide costs a drop; the level is lost at zero. */
  readonly ink: number;
  /** Seconds before the tide turns on each letter (none: no hurry). */
  readonly tide?: number;
  /** Display names of signs and spellings by id (ids not listed show as they are). */
  readonly names: Record<string, string>;
  /** Shape drawn on each sign's tile, by sign id (see `glyph.ts`); signs without one show their name. */
  readonly glyphs: Record<string, string>;
  readonly rounds: RoundSpecification[];
}
