/** Wording + data for the bespoke labs of the "pemasangan-alternatif" topic (quest "Kursi Pacu Jalur"). */

import type { PairingAlternativeSplitConfiguration } from "./pairing-alt-lab-split";
import type { PairingAlternativeJalurConfiguration } from "./pairing-alt-lab-jalur";

export type { PairingAlternativeSplitConfiguration } from "./pairing-alt-lab-split";
export type { PairingAlternativeJalurConfiguration } from "./pairing-alt-lab-jalur";

/** Rower m of clan n (both counted from 0), i.e. the pair ⟨n, m⟩. */
export interface PairingAlternativeRower {
  first: number;
  second: number;
}

/** A whole-number range for a slider or stepper. */
export interface PairingAlternativeRange {
  min: number;
  max: number;
  start: number;
}

/** Shared bits of notation used by every lab of the topic. */
export interface PairingAlternativeNames {
  /** KaTeX of the alternative pairing function, e.g. `h(n, m) = 2^n(2m+1) - 1`. */
  formulaTex: string;
  /** KaTeX of the injective code that leaves seats empty, e.g. `j(n, m) = 2^n 3^m`. */
  gappyTex: string;
  /** Inline text of a rower, slots `{{n}}`, `{{m}}`, e.g. `$\\langle {{n}}, {{m}} \\rangle$`. */
  pairTemplate: string;
  /** Slot `{{n}}`: a clan's name, e.g. "suku {{n}}". */
  clanTemplate: string;
  /** Caption of the array's rows (the clan n). */
  rowsCaption: string;
  /** Caption of the array's columns (the rower m). */
  columnsCaption: string;
}

/** Lab 1 · the seating bench: clan after clan takes every other empty seat while the source's array fills beside it. */
export interface PairingAlternativeBenchConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  /** How many seats of the endless canoe the bench shows (seats 1 … seats). */
  seats: number;
  /** Rows (clans) and columns (rowers) of the array beside the canoe. */
  arrayRows: number;
  arrayColumns: number;
  canoeCaption: string;
  bowLabel: string;
  arrayTitle: string;
  countLabel: string;
  stepBackLabel: string;
  stepForwardLabel: string;
  /** Jump to the last rower of the clan being seated. */
  clanLabel: string;
  resetLabel: string;
  seatModeLabel: string;
  codeModeLabel: string;
  /** Row note of clan 0, e.g. "ganjil". */
  rowPatternOdd: string;
  /** Row note of clan n ≥ 1, slot `{{pow}}` = 2ⁿ, e.g. "{{pow}} × ganjil". */
  rowPattern: string;
  /** Before anyone sits. */
  startLine: string;
  /** Slots `{{pair}}`, `{{seat}}`, `{{slot}}`, `{{clan}}`: the last rower seated. */
  placeLine: string;
  /** Slots `{{clan}}`, `{{list}}`, `{{pow}}`: the seats this clan holds so far. */
  clanLine: string;
  /** Slots `{{n}}`, `{{m}}`, `{{pow}}`, `{{odd}}`, `{{seat}}`, `{{code}}`: the formula agrees with the seat. */
  formulaLine: string;
  /** Slots `{{clan}}`, `{{list}}`: the empty seats the clan now being seated will take next (dashed). */
  nextLine: string;
  /** Slots `{{total}}`, `{{top}}`: every seat shown is full. */
  doneLine: string;
  /** Legend of the dashed seats. */
  nextLegend: string;
}

export interface PairingAltLabConfiguration {
  names: PairingAlternativeNames;
  bench: PairingAlternativeBenchConfiguration;
  split: PairingAlternativeSplitConfiguration;
  jalur: PairingAlternativeJalurConfiguration;
}
