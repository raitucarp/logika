/** Lab 3 of "himpunan-tak-terbilang": the kolintang in 3D, one row of bars per song, Oma Tine plays the flipped diagonal. */

export interface DiagonalKolintangConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  /** Overlay hint on the stage. */
  stageHint: string;
  /** Rows of bars (songs) and bars per row (beats); songs ≤ beats so every song has its diagonal bar. */
  songs: number;
  beats: number;
  /** The page of the songbook laid on the bars first (an id from the shared presets). */
  startPreset: string;
  presetsLabel: string;
  shuffleLabel: string;
  playLabel: string;
  resetLabel: string;
  /** Tag painted at the left of song row k on the stage, slot `{{k}}` (filled with subscript digits), e.g. "s{{k}}". */
  rowTag: string;
  /** Tag of Oma Tine's row on the stage, e.g. "s̄". */
  tuneTag: string;
  /** Overlay tag of a clicked row, slot `{{k}}`. */
  pickedTemplate: string;
  /** Before any row is clicked. */
  idleLine: string;
  /** Slot `{{list}}`: the tune Oma plays, beat by beat. */
  tuneLine: string;
  /** Slots `{{k}}`, `{{song}}`, `{{title}}`, `{{cell}}`, `{{bit}}`, `{{tuneCell}}`, `{{flip}}`: where the tune differs from row k. */
  differLine: string;
}
