/**
 * Data shapes for "Jala Jembatan Koordinat". Every word the player reads comes
 * from `src/data/games/pasangan-dan-produk.json`; code only references keys.
 */

export type FishKind = "kerapu" | "tongkol" | "kakap" | "bandeng" | "cakalang" | "tenggiri";

/**
 * How a clue on the fishermen's board writes a crossing:
 * - `pair`    ⟨a, b⟩ (or ⟨a, b, c⟩ in a layered bay),
 * - `set`     {a, b}: unordered, so it cannot tell ⟨a, b⟩ from ⟨b, a⟩,
 * - `wk`      {{a}, {a, b}} (Wiener–Kuratowski),
 * - `partial` one coordinate hidden as "?",
 * - `nested`  ⟨⟨a, b⟩, c⟩,
 * - `word`    the letters read as a tuple, e.g. "bac" = ⟨b, a, c⟩.
 */
export type ClueForm = "pair" | "set" | "wk" | "partial" | "nested" | "word";

export interface ClueSpec {
  /** Coordinates as labels, first coordinate first, e.g. ["1", "3"] or ["b", "a", "c"]. */
  at: string[];
  clue: ClueForm;
  /** `wk`: write the two inner sets in the other order, {{b, a}, {a}}. */
  flip?: boolean;
  /** `partial` / `word`: index of the coordinate written as "?". */
  hide?: number;
}

export interface SchoolSpec extends ClueSpec {
  fish: FishKind;
}

export interface HoldSpec {
  /** Crates in the hold when the level opens. */
  start: number;
  max: number;
}

export interface Spec {
  /** Coordinate sets: [A = posts (1st), B = bridge spans (2nd), C = depth layers (3rd, optional)]. */
  axes: string[][];
  /** In-world names of those sets, e.g. ["A", "B"] or ["A", "A", "A"]. */
  names: string[];
  schools?: SchoolSpec[];
  /** Reefs: a single net cast there tears (one extra net lost). */
  hazards?: ClueSpec[];
  /** Every crossing holds a school (the whole product A × B, or A³). */
  fillAll?: boolean;
  /** In-world board line shown when `fillAll` is set. */
  banner?: string;
  nets: number;
  /** Sweep nets: catch a whole line, every crossing that shares all coordinates but the last. */
  sweeps?: number;
  /** The player sets the hold size before the first cast; too small and the catch spills. */
  hold?: HoldSpec;
  /** Seconds before the tide turns (optional). */
  tide?: number;
  /** Nets used for three stars (and no torn net) and for two stars. */
  par: [number, number];
}

export interface Labels {
  hudNets: string;
  hudSweeps: string;
  hudFish: string;
  hudHold: string;
  hudHoldOpen: string;
  hudTide: string;
  hudAim: string;
  none: string;
  axisLetter1: string;
  axisLetter2: string;
  axisLetter3: string;
  postsSign: string;
  spansSign: string;
  layersSign: string;
  layerSign: string;
  boardTitle: string;
  boardLine: string;
  hazardName: string;
  doneMark: string;
  reefMark: string;
  fishKerapu: string;
  fishTongkol: string;
  fishKakap: string;
  fishBandeng: string;
  fishCakalang: string;
  fishTenggiri: string;
  holdSign: string;
  holdMinus: string;
  holdPlus: string;
  sweepSign: string;
  sweepSignOn: string;
  aimHint: string;
  aimFirst: string;
  catchPair: string;
  catchSet: string;
  catchSetSame: string;
  catchWk: string;
  catchPartial: string;
  catchNested: string;
  catchWord: string;
  catchFill: string;
  miss: string;
  missWhy: string;
  missSwap: string;
  tear: string;
  tearSwap: string;
  tearWhy: string;
  sweepEmpty: string;
  sweepTear: string;
  already: string;
  noNets: string;
  noSweeps: string;
  holdLocked: string;
  holdSet: string;
  holdFixed: string;
  notInAxis: string;
  toolOn: string;
  toolOff: string;
  notePair: string;
  notePair3: string;
  noteSet: string;
  noteSetSame: string;
  noteWk: string;
  notePartial: string;
  noteNested: string;
  noteWord: string;
  noteFill: string;
  winNote: string;
  winHoldOver: string;
  loseNets: string;
  loseTide: string;
  loseHold: string;
}
