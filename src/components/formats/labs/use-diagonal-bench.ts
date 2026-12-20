"use client";

import { useMemo, useState } from "react";
import { find, map, size } from "lodash-es";
import type { DiagonalBenchConfiguration, DiagonalNames, DiagonalPreset } from "@/data/schema/diagonal-lab";
import { antiDiagonal, bookOf, prependTune, randomBook, toggleBeat, type Book } from "./diagonal-math";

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

const pageOf = (preset: DiagonalPreset | undefined, beats: number, maxSongs: number): Book =>
  bookOf(preset?.songs ?? [], beats, Math.min(maxSongs, size(preset?.songs ?? [])));

const buildNextBeat = (previous: BenchState) => ({
  ...previous,
  built: Math.min(size(previous.book), previous.built + 1),
});
const buildEveryBeat = (previous: BenchState) => ({ ...previous, built: size(previous.book) });
const updateBuiltAndPicked = (previous: BenchState) => ({ ...previous, built: 0, picked: null });

/** Rio's songbook bench: the page of songs, the beats of Oma's tune built so far, and the song being compared. */
export function useDiagonalBench(
  configuration: DiagonalBenchConfiguration,
  names: DiagonalNames,
  presets: DiagonalPreset[]
) {
  const first = find(presets, { id: configuration.startPreset }) ?? presets[0];
  const createInitialState = () => ({
    book: pageOf(first, configuration.beats, configuration.maxSongs),
    titles: map(first?.songs ?? [], "title"),
    presetId: first?.id ?? null,
    built: 0,
    picked: null,
    added: 0,
  });
  const [state, setState] = useState<BenchState>(createInitialState);

  const fresh = (book: Book, titles: string[], presetId: string | null) =>
    setState({ book, titles, presetId, built: 0, picked: null, added: 0 });
  const choosePreset = (id: string) => {
    const preset = find(presets, { id });
    fresh(pageOf(preset, configuration.beats, configuration.maxSongs), map(preset?.songs ?? [], "title"), id);
  };
  const shuffle = () => fresh(randomBook(size(state.book) || 1, configuration.beats, Math.random), [], null);
  const toggle = (songNumber: number, beatNumber: number) => {
    const toggleSongBeat = (previous: BenchState) => {
      const createTitle = (title: string, index: number) => (index === songNumber - 1 ? "" : title);
      return {
        ...previous,
        book: toggleBeat(previous.book, songNumber, beatNumber),
        titles: map(previous.titles, createTitle),
        presetId: null,
      };
    };
    return setState(toggleSongBeat);
  };
  const nextBeat = () => setState(buildNextBeat);
  const playAll = () => setState(buildEveryBeat);
  const resetTune = () => setState(updateBuiltAndPicked);
  const pick = (songNumber: number) => {
    const updatePicked = (previous: BenchState) => ({
      ...previous,
      picked: previous.picked === songNumber ? null : songNumber,
    });
    return setState(updatePicked);
  };
  const addTune = () => {
    const prependOmaTune = (previous: BenchState) =>
      size(previous.book) >= configuration.maxSongs
        ? previous
        : {
            ...previous,
            book: prependTune(previous.book, configuration.beats),
            titles: [names.tuneTitle, ...previous.titles],
            built: 0,
            picked: 1,
            added: previous.added + 1,
            presetId: null,
          };
    return setState(prependOmaTune);
  };

  const tune = useMemo(() => antiDiagonal(state.book), [state.book]);
  const canAdd = size(state.book) < configuration.maxSongs && state.built === size(state.book);

  return { state, tune, canAdd, choosePreset, shuffle, toggle, nextBeat, playAll, resetTune, pick, addTune };
}
