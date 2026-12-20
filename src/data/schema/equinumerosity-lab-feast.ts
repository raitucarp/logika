/** Lab 3 of "sama-banyak": the begibung in 3D, where Inaq Sinah lays one plate by each diner. */

import type { EquinumerosityRule } from "./equinumerosity-lab-match";

/** A seating of the feast: a closed circle (finitely many diners and a stack of plates) or an endless spiral. */
export interface EquinumerosityFeastMode {
  id: string;
  label: string;
  kind: "finite" | "endless";
  /** Finite: how many diners sit and how many plates wait on the stack. */
  diners?: number;
  plates?: number;
  /** Endless: the number of the plate guest n gets, e.g. 2n. */
  rule?: EquinumerosityRule;
  note: string;
}

export interface EquinumerosityFeastConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  modes: EquinumerosityFeastMode[];
  /** Names of the diners of a finite circle, in seating order (as many as the largest circle). */
  dinerNames: string[];
  layNextLabel: string;
  layAllLabel: string;
  resetLabel: string;
  idleLine: string;
  /** Slot `{{a}}`: a plate is laid by diner a (`{{k}}` also exists, but Inaq Sinah never counts). */
  layLine: string;
  /** Every diner has one plate and the stack is empty. */
  matchLine: string;
  /** Slot `{{a}}`: the stack ran out before diner a. */
  moreDinersLine: string;
  /** Plates remain on the stack after the last diner. */
  morePlatesLine: string;
  /** Slots `{{n}}`, `{{m}}`: endless mode, guest n got plate m. */
  endlessLine: string;
  endlessNote: string;
  /** Slots `{{n}}`, `{{m}}`: tag of a guest who holds plate m. */
  endlessTag: string;
  /** Slots `{{a}}` (the diner, or the guest's number) and `{{m}}` (the guest's plate number): a clicked diner holds a plate / has none yet. */
  pickedHas: string;
  pickedNone: string;
  verdictYes: string;
  verdictNo: string;
}
