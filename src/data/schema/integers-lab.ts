/** Wording + data for the bespoke labs of the "bilangan-bulat" topic (quest "Nota Lelang Muncar"). */

import type { IntCalcConfig } from "./integers-lab-calc";
import type { IntHallConfig } from "./integers-lab-hall";

export type { IntCalcConfig, IntEmbedWords, IntOpId, IntOpWords } from "./integers-lab-calc";
export type { IntBoatSlip, IntHallConfig } from "./integers-lab-hall";

/** A boat's slip ⟨masuk, keluar⟩: crates brought in and crates taken out, both natural numbers. */
export interface IntSlip {
  masuk: number;
  keluar: number;
}

/** The notation the labs build their formulas with, as KaTeX. */
export interface IntTex {
  /** A box (equivalence class), slots `{{a}}`, `{{b}}`, e.g. `[{{a}}, {{b}}]` (or with `_{\\sim}`). */
  box: string;
  /** A natural number seen as an integer, slot `{{n}}`, e.g. `{{n}}_{\\mathbb{Z}}`. */
  embed: string;
}

/** A ready-made choice of slips on the ledger board. */
export interface IntLedgerPreset {
  id: string;
  label: string;
  /** What to look at (may hold inline `$…$`). */
  note: string;
  picks: IntSlip[];
}

/** One of the three properties of an equivalence relation, checked on the picked slips (slots `{{x}}`, `{{y}}`, `{{z}}`: A, B, C). */
export interface IntPropertyWords {
  label: string;
  /** KaTeX of the general claim, in letters. */
  claimTex: string;
  /** Not enough slips picked yet. */
  wait: string;
  /** The property, checked on the picked slips (may hold inline `$…$`). */
  ok: string;
  /** The premise fails on these slips, so there is nothing to carry over (symmetry and transitivity). */
  skip?: string;
}

/** Lab 1 · the ledger board: the quarter-plane ℕ² of slips, where a box is a diagonal line. */
export interface IntLedgerConfig {
  eyebrow: string;
  title: string;
  hint: string;
  /** The window shows slips with masuk and keluar from 0 to size − 1. */
  size: number;
  /**
   * Plain captions of the axes, e.g. "masuk →" and "keluar →". The keluar caption is drawn turned a quarter
   * turn along the left edge, reading upward, so its "→" points up the board.
   */
  axisMasuk: string;
  axisKeluar: string;
  presetsLabel: string;
  presets: IntLedgerPreset[];
  /** Names of the (up to three) picked slips, e.g. "A", "B", "C". */
  pickNames: string[];
  clearLabel: string;
  idleLine: string;
  /** Slots `{{name}}`, `{{pair}}`, `{{balance}}`, `{{box}}`: one picked slip and its box. */
  slipLine: string;
  /** Slots `{{box}}`, `{{list}}`: the members of the box inside the window (the line goes on past the edge). */
  boxLine: string;
  /** Slots `{{x}}`, `{{y}}`: the check a + d = c + b holds (same box) or fails. */
  sameLine: string;
  diffLine: string;
  checksTitle: string;
  propsTitle: string;
  refl: IntPropertyWords;
  sym: IntPropertyWords;
  trans: IntPropertyWords;
  /** Caption of the "goes on" arrow past the window's edge. */
  moreMark: string;
  legendLine: string;
  legendStart: string;
  legendMore: string;
}

export interface IntegersLabConfig {
  tex: IntTex;
  ledger: IntLedgerConfig;
  calc: IntCalcConfig;
  hall: IntHallConfig;
}
