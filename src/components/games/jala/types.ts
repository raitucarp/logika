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

export interface ClueSpecification {
  /** Coordinates as labels, first coordinate first, e.g. ["1", "3"] or ["b", "a", "c"]. */
  readonly at: string[];
  readonly clue: ClueForm;
  /** `wk`: write the two inner sets in the other order, {{b, a}, {a}}. */
  readonly flip?: boolean;
  /** `partial` / `word`: index of the coordinate written as "?". */
  readonly hide?: number;
}

export interface SchoolSpecification extends ClueSpecification {
  readonly fish: FishKind;
}

export interface HoldSpecification {
  /** Crates in the hold when the level opens. */
  readonly start: number;
  readonly max: number;
}

export interface Specification {
  /** Coordinate sets: [A = posts (1st), B = bridge spans (2nd), C = depth layers (3rd, optional)]. */
  readonly axes: string[][];
  /** In-world names of those sets, e.g. ["A", "B"] or ["A", "A", "A"]. */
  readonly names: string[];
  readonly schools?: SchoolSpecification[];
  /** Reefs: a single net cast there tears (one extra net lost). */
  readonly hazards?: ClueSpecification[];
  /** Every crossing holds a school (the whole product A × B, or A³). */
  readonly fillAll?: boolean;
  /** In-world board line shown when `fillAll` is set. */
  readonly banner?: string;
  readonly nets: number;
  /** Sweep nets: catch a whole line, every crossing that shares all coordinates but the last. */
  readonly sweeps?: number;
  /** The player sets the hold size before the first cast; too small and the catch spills. */
  readonly hold?: HoldSpecification;
  /** Seconds before the tide turns (optional). */
  readonly tide?: number;
  /** Nets used for three stars (and no torn net) and for two stars. */
  readonly targetNets: [number, number];
}

export interface Labels {
  readonly hudNets: string;
  readonly hudSweeps: string;
  readonly hudFish: string;
  readonly hudHold: string;
  readonly hudHoldOpen: string;
  readonly hudTide: string;
  readonly hudAim: string;
  readonly none: string;
  readonly axisLetter1: string;
  readonly axisLetter2: string;
  readonly axisLetter3: string;
  readonly postsSign: string;
  readonly spansSign: string;
  readonly layersSign: string;
  readonly layerSign: string;
  readonly boardTitle: string;
  readonly boardLine: string;
  readonly hazardName: string;
  readonly doneMark: string;
  readonly reefMark: string;
  readonly fishKerapu: string;
  readonly fishTongkol: string;
  readonly fishKakap: string;
  readonly fishBandeng: string;
  readonly fishCakalang: string;
  readonly fishTenggiri: string;
  readonly holdSign: string;
  readonly holdMinus: string;
  readonly holdPlus: string;
  readonly sweepSign: string;
  readonly sweepSignOn: string;
  readonly aimHint: string;
  readonly aimFirst: string;
  readonly catchPair: string;
  readonly catchSet: string;
  readonly catchSetSame: string;
  readonly catchKuratowski: string;
  readonly catchPartial: string;
  readonly catchNested: string;
  readonly catchWord: string;
  readonly catchFill: string;
  readonly miss: string;
  readonly missWhy: string;
  readonly missSwap: string;
  readonly tear: string;
  readonly tearSwap: string;
  readonly tearWhy: string;
  readonly sweepEmpty: string;
  readonly sweepTear: string;
  readonly already: string;
  readonly noNets: string;
  readonly noSweeps: string;
  readonly holdLocked: string;
  readonly holdSet: string;
  readonly holdFixed: string;
  readonly notInAxis: string;
  readonly toolOn: string;
  readonly toolOff: string;
  readonly notePair: string;
  readonly notePair3: string;
  readonly noteSet: string;
  readonly noteSetSame: string;
  readonly noteKuratowski: string;
  readonly notePartial: string;
  readonly noteNested: string;
  readonly noteWord: string;
  readonly noteFill: string;
  readonly winNote: string;
  readonly winHoldOver: string;
  readonly loseNets: string;
  readonly loseTide: string;
  readonly loseHold: string;
}
