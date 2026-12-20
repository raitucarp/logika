/** Wording + data for the bespoke labs of the "fungsi-pemasangan" topic (quest "Laci Kode Gang Pinggir"). */

import type { PairingCabinetConfiguration } from "./pairing-lab-cabinet";
import type { PairingTesterConfiguration } from "./pairing-lab-tester";

export type { PairingCabinetConfiguration } from "./pairing-lab-cabinet";
export type { PairingRule, PairingRuleKind, PairingTesterConfiguration } from "./pairing-lab-tester";

/** A drawer of the wall cabinet: row n, column m (both counted from 0), i.e. the pair ⟨n, m⟩. */
export interface PairingDrawer {
  first: number;
  second: number;
}

/** A whole-number range for a slider. */
export interface PairingRange {
  min: number;
  max: number;
  start: number;
}

/** A drawer of the running example with the herb it holds, e.g. angco in ⟨1, 2⟩. */
export interface PairingHerb extends PairingDrawer {
  name: string;
}

/** Shared bits of notation and the axis captions of every cabinet. */
export interface PairingNames {
  /** KaTeX of the pairing function, e.g. `g(n, m) = \\frac{(n+m+1)(n+m)}{2} + n`. */
  formulaTex: string;
  /** Inline text of a drawer, slots `{{n}}`, `{{m}}`, e.g. `$\\langle {{n}}, {{m}} \\rangle$`. */
  pairTemplate: string;
  /** Caption of the rows (n), e.g. "baris $n$". */
  rowsCaption: string;
  /** Caption of the columns (m), e.g. "kolom $m$". */
  columnsCaption: string;
  /** The named drawers of Engkong Liong's cabinet. */
  herbs: PairingHerb[];
  /** Slot `{{name}}`: how a herb is mentioned after a drawer, e.g. " (laci {{name}})"; filled into `{{herb}}` slots. */
  herbTemplate: string;
}

/** Lab 1 · the ledger bench: from drawer to code (and counting along the zig-zag), and from code back to drawer. */
export interface PairingBenchConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  encodeLabel: string;
  decodeLabel: string;
  /** How many rows and columns of drawers the bench shows. */
  size: number;
  start: PairingDrawer;
  /** The code the decoder starts with, and the codes it offers. */
  code: PairingRange;
  showAllLabel: string;
  hideAllLabel: string;
  pickHint: string;
  /** Slots `{{n}}`, `{{m}}`, `{{s}}`: the short diagonal s = n + m. */
  diagonalStep: string;
  /** Slots `{{s}}`, `{{sum}}` (0 + 1 + … + s), `{{t}}`: the triangular number, the code of ⟨0, s⟩ at the head of the diagonal. */
  triangleStep: string;
  /** Slots `{{t}}`, `{{n}}`, `{{code}}`, `{{pair}}`, `{{herb}}`: n steps down the diagonal. */
  shiftStep: string;
  countLabel: string;
  /** Slots `{{k}}`, `{{pair}}`: where the count stands. */
  countLine: string;
  /** Slots `{{left}}`, `{{pair}}`: how far the chosen drawer still is. */
  countAhead: string;
  /** Slots `{{code}}`, `{{pair}}`: the count reached the chosen drawer. */
  countMatch: string;
  /** Slots `{{code}}`, `{{pair}}`: the count went past the chosen drawer. */
  countPast: string;
  stepBackLabel: string;
  stepForwardLabel: string;
  resetLabel: string;
  codeLabel: string;
  ladderLabel: string;
  /** Slots `{{code}}`, `{{t}}`, `{{s}}`, `{{next}}`: the largest triangular number not above the code. */
  ladderStep: string;
  /** Slots `{{code}}`, `{{t}}`, `{{n}}`: the row. */
  rowStep: string;
  /** Slots `{{s}}`, `{{n}}`, `{{m}}`: the column. */
  columnStep: string;
  /** Slots `{{code}}`, `{{pair}}`, `{{herb}}`: the drawer found. */
  foundLine: string;
  /** Slots `{{code}}`, `{{pair}}`: the drawer lies outside the drawers shown. */
  outsideLine: string;
}

export interface PairingLabConfiguration {
  names: PairingNames;
  bench: PairingBenchConfiguration;
  tester: PairingTesterConfiguration;
  cabinet: PairingCabinetConfiguration;
}
