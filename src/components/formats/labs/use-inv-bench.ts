"use client";

import { useState } from "react";
import { find } from "lodash-es";
import type { InvBenchPreset } from "@/data/schema/inverses-lab";
import { choiceAt, countRight, leftFromProof, mapOf, rightFromChoice, toTable, type Table } from "./inv-math";

export interface InvBenchState {
  readonly presetId: string;
  /** The table drawn back so far (spelling ↦ sign). */
  readonly g: Table;
  /** The spelling waiting for its arrow back. */
  readonly selected: string | null;
  /** The default sign a of the left-inverse proof. */
  readonly fallback: string;
  /** Which right inverse the "right" button built last (counts up through all of them). */
  readonly choice: number;
}

const fromPreset = (p: InvBenchPreset | undefined): InvBenchState => ({
  presetId: p?.id ?? "",
  g: toTable(p?.spellings ?? [], p?.back),
  selected: null,
  fallback: p?.fallback ?? p?.signs[0] ?? "",
  choice: -1,
});

/** Two-way bench state: f comes from the preset, the learner draws g backwards spelling by spelling. */
export function useInvBench(presets: InvBenchPreset[]) {
  const [state, setState] = useState<InvBenchState>(() => fromPreset(presets[0]));
  const preset = find(presets, { id: state.presetId }) ?? presets[0];
  const m = mapOf(preset);

  const loadPreset = (id: string) => setState(fromPreset(find(presets, { id })));
  const clickSpelling = (y: string) => setState((s) => ({ ...s, selected: s.selected === y ? null : y }));
  const clickSign = (x: string) =>
    setState((s) => (s.selected === null ? s : { ...s, g: { ...s.g, [s.selected]: x }, selected: null }));
  const clear = () => setState((s) => ({ ...s, g: {}, selected: null, choice: -1 }));
  const buildLeft = (fallback = state.fallback) =>
    setState((s) => ({ ...s, fallback, g: leftFromProof(m, fallback), selected: null, choice: -1 }));
  const buildRight = () =>
    setState((s) => {
      const choice = (s.choice + 1) % Math.max(1, countRight(m));
      return { ...s, choice, g: rightFromChoice(m, choiceAt(m, choice)), selected: null };
    });

  return { state, preset, m, loadPreset, clickSpelling, clickSign, clear, buildLeft, buildRight };
}
