/** Wording + data for the bespoke labs of the "fungsi-parsial" topic (quest "Mercusuar Sandi Belitung"). */

import type { PartialFunctionBeaconConfiguration } from "./partial-lab-beacon";
import type { PartialFunctionReverseConfiguration } from "./partial-lab-reverse";

export type { PartialFunctionBeaconConfiguration } from "./partial-lab-beacon";
export type { PartialFunctionReverseConfiguration, PartialFunctionStripConfiguration } from "./partial-lab-reverse";

/** A member of A or B: a short symbol and its everyday name. */
export interface PartialFunctionMember {
  /** Short symbol used in the math, e.g. "p". */
  id: string;
  /** Everyday name shown beside the symbol, e.g. "putih". */
  name: string;
}

/** A light signal of a boat (a member of the daerah asal A): the colour of the lantern glass. */
export interface PartialFunctionSignal extends PartialFunctionMember {
  /** CSS / hex colour of the lantern glass, e.g. "#f2efe8". */
  color: string;
}

/** How the lighthouse lamp shows a reply: one long beam, three short blinks, a slow sweep, two slow blinks. */
export type PartialFunctionPattern = "long" | "short3" | "sweep" | "slow2";

/** A reply of the lighthouse lamp (a member of the daerah kawan B) and the light pattern that says it. */
export interface PartialFunctionReply extends PartialFunctionMember {
  pattern: PartialFunctionPattern;
}

/** One line of the code book: signal `from` (in A) is answered by reply `to` (in B). */
export interface PartialFunctionEntry {
  from: string;
  to: string;
}

/** A ready-made code book: a set of entries, one reply per signal or not. */
export interface PartialFunctionBookPreset {
  id: string;
  label: string;
  /** Everyday description (may hold inline `$…$`). */
  note: string;
  entries: PartialFunctionEntry[];
}

/** KaTeX letters of the running example. */
export interface PartialFunctionNames {
  /** The partial function, e.g. `f`. */
  functionLetter: string;
  /** KaTeX of the partial-function arrow, e.g. `\\rightharpoonup`. */
  arrow: string;
  domain: string;
  codomain: string;
  /** The relation written in a book, e.g. `R`. */
  relation: string;
  /** Its graph, e.g. `R_f`. */
  graph: string;
  /** The reversed book of the problem, e.g. `g`. */
  reverse: string;
}

/** Captions shared by the chalk wall and the arrow diagram. */
export interface PartialFunctionTableCopy {
  /** Small caption in the wall corner, e.g. "B ╲ A". */
  corner: string;
  /** Caption under the columns (the signals of A). */
  columnsCaption: string;
  /** Caption beside the rows (the replies of B). */
  rowsCaption: string;
  /** Head of the status row (↓ / ↑). */
  statusHead: string;
  arrowLabel: string;
  /** Mark beside a defined signal, e.g. "↓". */
  definedMark: string;
  /** Mark beside an undefined signal, e.g. "↑". */
  undefinedMark: string;
  /** Mark beside a signal with two replies or more. */
  clashMark: string;
}

export interface PartialFunctionBookConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  presetsLabel: string;
  presets: PartialFunctionBookPreset[];
  customLabel: string;
  clearLabel: string;
  customNote: string;
  listingLabel: string;
  checksLabel: string;
  /** Check 1: at most one reply per signal (may hold `$…$`). */
  partialLabel: string;
  partialOk: string;
  /** Slots `{{x}}`, `{{name}}`, `{{ys}}`: signal x has the replies ys. */
  partialBreak: string;
  /** Check 2: every signal has a reply. */
  totalLabel: string;
  totalOk: string;
  /** Slots `{{xs}}`: the signals the keeper leaves dark. */
  totalBreak: string;
  /** Verdicts: partial and total / partial, not total / not a partial function. */
  verdictTotal: string;
  verdictPartial: string;
  verdictBroken: string;
  /** Explains the highlighted dom f (may hold `$…$`). */
  domainNote: string;
  /** Shown when dom f is empty (the empty book). */
  emptyNote: string;
}

export interface PartialLabConfiguration {
  signals: PartialFunctionSignal[];
  replies: PartialFunctionReply[];
  names: PartialFunctionNames;
  table: PartialFunctionTableCopy;
  book: PartialFunctionBookConfiguration;
  reverse: PartialFunctionReverseConfiguration;
  beacon: PartialFunctionBeaconConfiguration;
}
