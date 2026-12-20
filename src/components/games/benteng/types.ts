/** Data model of "Benteng Bilangan" (tower defence over the important sets). */

/** Number towers: ℤ⁺ ⊊ ℕ ⊊ ℤ ⊊ ℚ ⊊ ℝ. */
export type NumberDomain = "Zpos" | "N" | "Z" | "Q" | "R";

/** Finest class of a number wanderer; decides which number sets contain it. */
export type NumberClass = "zero" | "pos" | "neg" | "frac" | "irr";

/** number = a value, word = a finite string (A*), stream = an infinite sequence (A^ω). */
export type UnitKind = "number" | "word" | "stream";

export interface TowerBase {
  readonly id: string;
  /** In-world glyph (Unicode, no KaTeX), e.g. "ℕ", "{a,b}*", "𝔹^ω". */
  readonly glyph: string;
  readonly cost: number;
}

export type TowerSpecification =
  | (TowerBase & { readonly kind: "number"; readonly domain: NumberDomain })
  | (TowerBase & { readonly kind: "word"; readonly alphabet: string; readonly maxLength?: number })
  | (TowerBase & { readonly kind: "stream"; readonly alphabet: string });

export interface WaveSpecification {
  readonly kind: UnitKind;
  /** number: "−3", "1/2", "0,75", "√2", "π"; word: "ab", "Λ"; stream: repeating pattern "01" or random "?01". */
  readonly units: string[];
  /** Seconds between two wanderers. */
  readonly gap: number;
  /** Tiles per second. */
  readonly speed: number;
  readonly health?: number;
  /** Optional teaching toast when the wave starts. */
  readonly toast?: string;
}

export interface Specification {
  readonly coins: number;
  readonly lives: number;
  /** Coins earned per captured wanderer. */
  readonly bounty: number;
  /** Seconds before the first wave (Space skips). */
  readonly preparation: number;
  /** Seconds between waves once the path is clear. */
  readonly breather: number;
  /** Seconds to hold out after the last wave has arrived (infinite sequences never end). */
  readonly survive?: number;
  /** Coins left needed for the coin star. */
  readonly starCoins: number;
  /** Waypoints in tile coordinates; the first lies in the sea, the last is the gate. */
  readonly path: [number, number][];
  /** Stone build tiles. */
  readonly pads: [number, number][];
  readonly towers: TowerSpecification[];
  readonly waves: WaveSpecification[];
}

export type LabelKey =
  | "hudLives"
  | "hudCoins"
  | "hudWave"
  | "hudNext"
  | "hudSurvive"
  | "hudPick"
  | "hudSpeed"
  | "valueNone"
  | "valueSeconds"
  | "valueWave"
  | "speedNormal"
  | "speedFast"
  | "speedPaused"
  | "nameNumber"
  | "nameWord"
  | "nameStream"
  | "shopTag"
  | "shopTagTouch"
  | "toastStart"
  | "toastPick"
  | "toastPoor"
  | "toastOccupied"
  | "toastNoPick"
  | "toastSellAsk"
  | "toastSold"
  | "toastWave"
  | "toastLastWave"
  | "toastReveal"
  | "toastHold"
  | "toastSurvive"
  | "refuse"
  | "reveal"
  | "bounty"
  | "lifeLost"
  | "leakUnguarded"
  | "leakOverwhelmed"
  | "leakBusy"
  | "leakKind"
  | "leakZero"
  | "leakNeg"
  | "leakFrac"
  | "leakIrr"
  | "leakLetter"
  | "leakLong"
  | "leakFinite"
  | "leakWordInNet"
  | "leakStreamLetter"
  | "winNote"
  | "loseReason";

export type Labels = Record<LabelKey, string>;
