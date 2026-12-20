/** Wording + data for the 3D lighthouse lab of the "fungsi-parsial" topic. */

import type { PartialFunctionBookPreset, PartialFunctionEntry } from "./partial-lab";

export interface PartialFunctionBeaconConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  booksLabel: string;
  /** Relations R written in the keeper's book; one may give a signal two replies. */
  books: PartialFunctionBookPreset[];
  /** Entries added when "serial" is switched on, so every signal gets a reply. */
  serialFill: PartialFunctionEntry[];
  serialOnLabel: string;
  serialOffLabel: string;
  askAllLabel: string;
  resetLabel: string;
  signalsLabel: string;
  /** Slots `{{x}}`, `{{name}}`, `{{y}}`, `{{reply}}`: the lamp answered x with y. */
  answeredTemplate: string;
  /** Slots `{{x}}`, `{{name}}`: the lamp stayed dark for x. */
  darkTemplate: string;
  /** Slots `{{x}}`, `{{name}}`, `{{ys}}`: the book gives x several replies, the lamp flickers. */
  flickerTemplate: string;
  /** Slots `{{x}}`, `{{name}}`: x has not flashed yet. */
  waitingTemplate: string;
  litLabel: string;
  /** Verdict when R gives every signal at most one reply (may hold `$…$`). */
  uniqueVerdict: string;
  /** Verdict when R is also serial: f is total. */
  serialVerdict: string;
  /** Verdict when a signal has two replies: R is not the graph of any partial function. */
  clashVerdict: string;
  /** Shown once every signal has flashed and the lit pairs equal R. */
  doneNote: string;
  /** Prefix of the floating tag naming the boat that flashed last. */
  pickedPrefix: string;
}
