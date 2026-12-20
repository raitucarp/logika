"use client";

import { useState } from "react";
import { find } from "lodash-es";
import type { InverseBenchPreset } from "@/data/schema/inverses-lab";
import { choiceAt, countRight, leftFromProof, rightFromChoice } from "./inverse-math";
import { mapOf, toTable, type Table } from "./inverse-map";

export interface InverseBenchState {
  readonly presetId: string;
  /** The table drawn back so far (spelling ↦ sign). */
  readonly backward: Table;
  /** The spelling waiting for its arrow back. */
  readonly selected: string | null;
  /** The default sign a of the left-inverse proof. */
  readonly fallback: string;
  /** Which right inverse the "right" button built last (counts up through all of them). */
  readonly choice: number;
}

const fromPreset = (preset: InverseBenchPreset | undefined): InverseBenchState => ({
  presetId: preset?.id ?? "",
  backward: toTable(preset?.spellings ?? [], preset?.back),
  selected: null,
  fallback: preset?.fallback ?? preset?.signs[0] ?? "",
  choice: -1,
});

const clearBackwardMap = (previous: InverseBenchState) => ({ ...previous, backward: {}, selected: null, choice: -1 });

/** Two-way bench state: f comes from the preset, the learner draws g backwards spelling by spelling. */
export function useInverseBench(presets: InverseBenchPreset[]) {
  const createInitialState = () => fromPreset(presets[0]);
  const [state, setState] = useState<InverseBenchState>(createInitialState);
  const preset = find(presets, { id: state.presetId }) ?? presets[0];
  const map = mapOf(preset);

  const loadPreset = (id: string) => setState(fromPreset(find(presets, { id })));
  const clickSpelling = (y: string) => {
    const updateSelected = (previous: InverseBenchState) => ({
      ...previous,
      selected: previous.selected === y ? null : y,
    });
    return setState(updateSelected);
  };
  const clickSign = (x: string) => {
    const linkSelectedSpelling = (previous: InverseBenchState) =>
      previous.selected === null
        ? previous
        : { ...previous, backward: { ...previous.backward, [previous.selected]: x }, selected: null };
    return setState(linkSelectedSpelling);
  };
  const clear = () => setState(clearBackwardMap);
  const buildLeft = (fallback = state.fallback) => {
    const buildLeftInverse = (previous: InverseBenchState) => ({
      ...previous,
      fallback,
      backward: leftFromProof(map, fallback),
      selected: null,
      choice: -1,
    });
    return setState(buildLeftInverse);
  };
  const buildRight = () => {
    const buildNextRightInverse = (previous: InverseBenchState) => {
      const choice = (previous.choice + 1) % Math.max(1, countRight(map));
      return { ...previous, choice, backward: rightFromChoice(map, choiceAt(map, choice)), selected: null };
    };
    return setState(buildNextRightInverse);
  };

  return { state, preset, map, loadPreset, clickSpelling, clickSign, clear, buildLeft, buildRight };
}
