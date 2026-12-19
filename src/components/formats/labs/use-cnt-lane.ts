"use client";

import { useMemo, useState } from "react";
import { find, map, range, take } from "lodash-es";
import type { CntLaneConfig, CntNames } from "@/data/schema/cantor-lab";
import { emptyGrid, gridOf, nobodysList, toggleCell, type Grid } from "./cnt-math";
import type { LaneView } from "./cnt-lane-motion";

interface LaneState {
  readonly presetId: string | null;
  readonly grid: Grid;
  readonly picked: number | null;
  readonly visited: number;
  readonly tour: { id: number; doors: number[] } | null;
  /** Walks so far; never reset, so every walk has a fresh id for the 3D stage. */
  readonly seq: number;
}

/** The kampung lane: every house's list, the picked house, and how far Bang Jali has carried the list nobody holds. */
export function useCntLane(config: CntLaneConfig, names: CntNames) {
  const n = config.count;
  const first = config.presets[0];
  const [state, setState] = useState<LaneState>(() => ({
    presetId: first?.id ?? null,
    grid: first ? gridOf(names.houses, n, first.lists) : emptyGrid(n),
    picked: null,
    visited: 0,
    tour: null,
    seq: 0,
  }));
  const home = { visited: 0, tour: null };

  const choose = (id: string) =>
    setState((s) => {
      const preset = find(config.presets, { id });
      return preset ? { ...s, ...home, presetId: id, grid: gridOf(names.houses, n, preset.lists) } : s;
    });
  const pick = (x: number) => setState((s) => ({ ...s, picked: s.picked === x ? null : x }));
  const toggle = (y: number) =>
    setState((s) => (s.picked === null ? s : { ...s, ...home, presetId: null, grid: toggleCell(s.grid, s.picked, y) }));
  const walk = ({ seq }: LaneState, doors: number[]) => ({ seq: seq + 1, tour: { id: seq + 1, doors } });
  const walkNext = () => setState((s) => (s.visited >= n ? s : { ...s, visited: s.visited + 1, ...walk(s, [s.visited]) }));
  const walkAll = () => setState((s) => (s.visited >= n ? s : { ...s, visited: n, ...walk(s, range(s.visited, n)) }));
  const reset = () => setState((s) => ({ ...s, ...home }));

  const bar = useMemo(() => nobodysList(state.grid), [state.grid]);
  const shorts = useMemo(() => map(take(names.houses, n), "short"), [names.houses, n]);
  const view: LaneView = useMemo(
    () => ({ grid: state.grid, bar, picked: state.picked, visited: state.visited, tour: state.tour }),
    [state.grid, bar, state.picked, state.visited, state.tour]
  );
  return { state, n, bar, shorts, view, choose, pick, toggle, walkNext, walkAll, reset };
}
