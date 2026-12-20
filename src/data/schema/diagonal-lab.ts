/** Wording + data for the bespoke labs of the "himpunan-tak-terbilang" topic (quest "Nada Diagonal Kolintang"). */

import type { DiagonalSetsConfiguration } from "./diagonal-lab-sets";
import type { DiagonalKolintangConfiguration } from "./diagonal-lab-kolintang";

export type {
  DiagonalRow,
  DiagonalRowRule,
  DiagonalSetsConfiguration,
  DiagonalSetsMode,
  DiagonalSetsModeId,
} from "./diagonal-lab-sets";
export type { DiagonalKolintangConfiguration } from "./diagonal-lab-kolintang";

/** One "lagu ketuk" of Rio's songbook: on beat 1, 2, 3, … strike (1) or rest (0). */
export interface DiagonalSong {
  /** Short everyday name of the song, e.g. "selang-seling". */
  title: string;
  /** Its first beats as a string of 0s and 1s, beat 1 first, e.g. "10101010". Missing beats count as rests. */
  beats: string;
}

/** A ready-made page of Rio's songbook. */
export interface DiagonalPreset {
  id: string;
  label: string;
  songs: DiagonalSong[];
}

/** Shared bits of notation and the captions of every songbook grid. */
export interface DiagonalNames {
  /** Inline text of song k, slot `{{k}}`, e.g. `$s_{{k}}$`. */
  songTemplate: string;
  /** Inline text of Oma Tine's tune, e.g. `$\\overline{s}$`. */
  tuneName: string;
  /** Inline text of beat n of song k, slots `{{k}}`, `{{n}}`, e.g. `$s_{{k}}({{n}})$`. */
  cellTemplate: string;
  /** Inline text of beat n of the tune, slot `{{n}}`, e.g. `$\\overline{s}({{n}})$`. */
  tuneCellTemplate: string;
  /** KaTeX of the diagonal rule, e.g. `\\overline{s}(n) = 1 - s_n(n)`. */
  ruleTex: string;
  /** Word for a struck beat (1), e.g. "ketuk". */
  strikeWord: string;
  /** Word for a rest (0), e.g. "diam". */
  restWord: string;
  /** Caption of the beat axis, e.g. "ketukan $n$ →". */
  beatsCaption: string;
  /** Caption of the song axis, e.g. "lagu ↓". */
  songsCaption: string;
  /** Everyday name of Oma Tine's tune when it is written into the book, e.g. "Lagu Oma". */
  tuneTitle: string;
  /** How a song's name follows its symbol, slot `{{name}}`, e.g. " ({{name}})"; filled into `{{title}}` slots. */
  titleTemplate: string;
  /** Mark of a beat the tune cannot fix yet (its song is further down the book), e.g. "?". */
  unknownMark: string;
  /** Mark of the endless rest of a list or song, e.g. "…". */
  moreMark: string;
}

/** Lab 1 · Rio's songbook bench: edit the songs, build Oma Tine's tune beat by beat, compare it with every song. */
export interface DiagonalBenchConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  /** How many beats of every song the bench shows. */
  beats: number;
  /** The songbook may grow (by adding Oma's tune in front) up to this many songs. */
  maxSongs: number;
  /** The preset shown first (an id from the shared presets). */
  startPreset: string;
  presetsLabel: string;
  randomLabel: string;
  editHint: string;
  nextBeatLabel: string;
  playAllLabel: string;
  resetTuneLabel: string;
  addLabel: string;
  /** Slots `{{count}}` (songs now in the book), `{{tune}}`: the tune was written on page one; its own diagonal escapes again. */
  addedLine: string;
  /** Before the first beat is built. */
  idleStep: string;
  /** Slots `{{n}}`, `{{song}}`, `{{title}}`, `{{cell}}`, `{{bit}}`, `{{word}}`, `{{tuneCell}}`, `{{flip}}`, `{{flipWord}}`: one beat of the tune. */
  beatStep: string;
  /** Slot `{{n}}`: a beat beyond the songs shown, fixed by song n further down the book. */
  laterBeat: string;
  pickHint: string;
  /** Slots `{{k}}`, `{{song}}`, `{{title}}`, `{{cell}}`, `{{bit}}`, `{{tuneCell}}`, `{{flip}}`: the tune differs from song k at beat k. */
  differLine: string;
  /** Slots `{{k}}`, `{{j}}`, `{{song}}`, `{{title}}`: the tune already differs from song k at an earlier beat j. */
  earlierLine: string;
  /** Slots `{{k}}`, `{{song}}`, `{{title}}`: beat k of the tune is not built yet. */
  waitLine: string;
  /** Slot `{{count}}`: the whole tune is built and differs from every song. */
  verdictLine: string;
}

export interface DiagonalLabConfiguration {
  names: DiagonalNames;
  presets: DiagonalPreset[];
  bench: DiagonalBenchConfiguration;
  sets: DiagonalSetsConfiguration;
  kolintang: DiagonalKolintangConfiguration;
}
