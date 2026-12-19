"use client";

import { useMemo, useState } from "react";
import { find, map, size } from "lodash-es";
import type { DgnBenchConfig, DgnNames, DgnPreset } from "@/data/schema/diagonal-lab";
import { antiDiagonal, bookOf, prependTune, randomBook, toggleBeat, type Book } from "./dgn-math";

interface BenchState {
  readonly book: Book;
  /** Everyday names of the songs on the page ("" once a song is edited or shuffled). */
  readonly titles: string[];
  /** The preset on the page, or null once the learner edited or shuffled it. */
  readonly presetId: string | null;
  /** How many beats of Oma's tune are built (0 … songs). */
  readonly built: number;
  /** The song the learner compares with the tune (1-based), or null. */
  readonly picked: number | null;
  /** How many times the tune was written on page one. */
  readonly added: number;
}

const pageOf = (preset: DgnPreset | undefined, beats: number, maxSongs: number): Book =>
  bookOf(preset?.songs ?? [], beats, Math.min(maxSongs, size(preset?.songs ?? [])));

/** Rio's songbook bench: the page of songs, the beats of Oma's tune built so far, and the song being compared. */
export function useDgnBench(config: DgnBenchConfig, names: DgnNames, presets: DgnPreset[]) {
  const first = find(presets, { id: config.startPreset }) ?? presets[0];
  const [state, setState] = useState<BenchState>(() => ({
    book: pageOf(first, config.beats, config.maxSongs),
    titles: map(first?.songs ?? [], "title"),
    presetId: first?.id ?? null,
    built: 0,
    picked: null,
    added: 0,
  }));

  const fresh = (book: Book, titles: string[], presetId: string | null) => setState({ book, titles, presetId, built: 0, picked: null, added: 0 });
  const choosePreset = (id: string) => {
    const preset = find(presets, { id });
    fresh(pageOf(preset, config.beats, config.maxSongs), map(preset?.songs ?? [], "title"), id);
  };
  const shuffle = () => fresh(randomBook(size(state.book) || 1, config.beats, Math.random), [], null);
  const toggle = (k: number, n: number) =>
    setState((s) => ({ ...s, book: toggleBeat(s.book, k, n), titles: map(s.titles, (t, i) => (i === k - 1 ? "" : t)), presetId: null }));
  const nextBeat = () => setState((s) => ({ ...s, built: Math.min(size(s.book), s.built + 1) }));
  const playAll = () => setState((s) => ({ ...s, built: size(s.book) }));
  const resetTune = () => setState((s) => ({ ...s, built: 0, picked: null }));
  const pick = (k: number) => setState((s) => ({ ...s, picked: s.picked === k ? null : k }));
  const addTune = () =>
    setState((s) =>
      size(s.book) >= config.maxSongs
        ? s
        : { ...s, book: prependTune(s.book, config.beats), titles: [names.tuneTitle, ...s.titles], built: 0, picked: 1, added: s.added + 1, presetId: null }
    );

  const tune = useMemo(() => antiDiagonal(state.book), [state.book]);
  const canAdd = size(state.book) < config.maxSongs && state.built === size(state.book);

  return { state, tune, canAdd, choosePreset, shuffle, toggle, nextBeat, playAll, resetTune, pick, addTune };
}
