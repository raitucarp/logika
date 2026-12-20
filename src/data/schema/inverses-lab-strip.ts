/** Wording of the 3D scribe's table of the "invers-fungsi" topic: a lontar strip translated forth and back. */

import type { InverseTable } from "./inverses-lab";

/** A table pair (f and g) with a word to send each way. */
export interface InverseStripTable extends InverseTable {
  id: string;
  label: string;
  note: string;
  /** Signs of the lontar strip, sent A → B → A (tests g ∘ f). */
  word: string[];
  /** Spellings of Daeng Mappe's letter, sent B → A → B (tests f ∘ g). */
  letter: string[];
}

export interface InverseStripConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  tablesLabel: string;
  tables: InverseStripTable[];
  directionLabel: string;
  forthLabel: string;
  backLabel: string;
  replayLabel: string;
  /** Short tags floating over the three rows on the table. */
  rowTags: { source: string; middle: string; result: string };
  /** Slots `{{a}}`, `{{b}}`, `{{c}}`: one tile's trip, e.g. "ka → ka → ka". */
  tripTemplate: string;
  allHome: string;
  /** Slots `{{i}}` (place, from 1), `{{a}}`, `{{c}}`: a tile that came back different. */
  lost: string;
  /** Slots `{{n}}`, `{{total}}`: how many tiles came home. */
  scoreTemplate: string;
}
