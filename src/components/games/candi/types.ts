import type { TokenKind } from "../engine";

/**
 * Items are written as strings: a loose relic is its kind (`"pala"`), a
 * woven pouch is a set of relics in braces (`"{pala,lada}"`). The bag, gate
 * carvings and altar sets are lists of such keys.
 */
export type ItemKey = string;

/** Gate rules compare the bag (tas) with the carved set G. */
export type GateRule = "bagian" | "kunci" | "sejati" | "kembar";

/** Altar rules: ∈ (one relic), ⊆ (one pouch), both, or a power-set tray. */
export type AltarRule = "anggota" | "bagian" | "anggota-bagian" | "kuasa";

export interface GateSpec {
  rule: GateRule;
  set: ItemKey[];
}

export interface AltarSpec {
  rule: AltarRule;
  /** Carved set A (for trays: the base set whose subsets are laid out). */
  set: ItemKey[];
  /** Relics already lying on a tray at the start. */
  fill?: ItemKey[];
  /** Carved-in-stone tray: its contents cannot change. */
  locked?: boolean;
}

/**
 * Map legend: `#` wall, `.` floor, `~` lotus pond, `t` tree, `L` brazier,
 * `S` start, `X` exit, `G` gate, `A` altar/tray, `r` relic, `o` relic spring.
 * Gates, altars, relics and springs are matched to their letters in reading
 * order (row by row, left to right).
 */
export interface CandiSpec {
  map: string[];
  items: ItemKey[];
  springs: TokenKind[];
  gates: GateSpec[];
  altars: AltarSpec[];
  /** Moves (steps + placing/taking) of a tidy solution, for stars. */
  par: number;
  /** Torches = mistakes allowed before the level is lost. */
  torches: number;
}

/**
 * Game-wide wording from the JSON. Keys with dots (`n.pala`, `no.bagian.extra`)
 * are looked up dynamically, hence the index signature.
 */
export interface CandiLabels extends Record<string, string> {
  hudMoves: string;
  hudTorches: string;
  hudBag: string;
  hudTrays: string;
  bagEmpty: string;
  exitSign: string;
  exitOpen: string;
  exitClosed: string;
  spring: string;
  alreadyHave: string;
  placeFull: string;
  nothingToTake: string;
  nothingToDrop: string;
  winNote: string;
  loseTorches: string;
  traysDone: string;
  hintElemVsSet: string;
}

export interface Coord {
  x: number;
  z: number;
}
