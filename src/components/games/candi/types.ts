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

export interface GateSpecification {
  readonly rule: GateRule;
  readonly set: ItemKey[];
}

export interface AltarSpecification {
  readonly rule: AltarRule;
  /** Carved set A (for trays: the base set whose subsets are laid out). */
  readonly set: ItemKey[];
  /** Relics already lying on a tray at the start. */
  readonly fill?: ItemKey[];
  /** Carved-in-stone tray: its contents cannot change. */
  readonly locked?: boolean;
}

/**
 * Map legend: `#` wall, `.` floor, `~` lotus pond, `t` tree, `L` brazier,
 * `S` start, `X` exit, `G` gate, `A` altar/tray, `r` relic, `o` relic spring.
 * Gates, altars, relics and springs are matched to their letters in reading
 * order (row by row, left to right).
 */
export interface CandiSpecification {
  readonly map: string[];
  readonly items: ItemKey[];
  readonly springs: TokenKind[];
  readonly gates: GateSpecification[];
  readonly altars: AltarSpecification[];
  /** Moves (steps + placing/taking) of a tidy solution, for stars. */
  readonly targetMoves: number;
  /** Torches = mistakes allowed before the level is lost. */
  readonly torches: number;
}

/**
 * Game-wide wording from the JSON. Keys with dots (`n.pala`, `no.bagian.extra`)
 * are looked up dynamically, hence the index signature.
 */
export interface CandiLabels extends Record<string, string> {
  readonly hudMoves: string;
  readonly hudTorches: string;
  readonly hudBag: string;
  readonly hudTrays: string;
  readonly bagEmpty: string;
  readonly exitSign: string;
  readonly exitOpen: string;
  readonly exitClosed: string;
  readonly spring: string;
  readonly alreadyHave: string;
  readonly placeFull: string;
  readonly nothingToTake: string;
  readonly nothingToDrop: string;
  readonly winNote: string;
  readonly loseTorches: string;
  readonly traysDone: string;
  readonly hintElementVersusSet: string;
}

export interface Coordinate {
  readonly x: number;
  readonly z: number;
}
