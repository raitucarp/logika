"use client";

import { useMemo, useState } from "react";
import { find, map, range, take } from "lodash-es";
import type { CountLaneConfiguration, CountNames } from "@/data/schema/cantor-lab";
import { emptyGrid, gridOf, nobodysList, toggleCell, type Grid } from "./count-math";
import type { LaneView } from "./count-lane-motion";

interface LaneState {
  readonly presetId: string | null;
  readonly grid: Grid;
  readonly picked: number | null;
  readonly visited: number;
  readonly tour: { id: number; doors: number[] } | null;
  /** Walks so far; never reset, so every walk has a fresh id for the 3D stage. */
  readonly walkCount: number;
}

/** The kampung lane: every house's list, the picked house, and how far Bang Jali has carried the list nobody holds. */
export function useCountLane(configuration: CountLaneConfiguration, names: CountNames) {
  const count = configuration.count;
  const first = configuration.presets[0];
  const createInitialState = () => ({
    presetId: first?.id ?? null,
    grid: first ? gridOf(names.houses, count, first.lists) : emptyGrid(count),
    picked: null,
    visited: 0,
    tour: null,
    walkCount: 0,
  });
  const [state, setState] = useState<LaneState>(createInitialState);
  const home = { visited: 0, tour: null };

  const choose = (id: string) => {
    const choosePreset = (previous: LaneState) => {
      const preset = find(configuration.presets, { id });
      return preset
        ? { ...previous, ...home, presetId: id, grid: gridOf(names.houses, count, preset.lists) }
        : previous;
    };
    return setState(choosePreset);
  };
  const pick = (x: number) => {
    const updatePicked = (previous: LaneState) => ({ ...previous, picked: previous.picked === x ? null : x });
    return setState(updatePicked);
  };
  const toggle = (y: number) => {
    const toggleGuest = (previous: LaneState) =>
      previous.picked === null
        ? previous
        : { ...previous, ...home, presetId: null, grid: toggleCell(previous.grid, previous.picked, y) };
    return setState(toggleGuest);
  };
  const walk = ({ walkCount }: LaneState, doors: number[]) => ({
    walkCount: walkCount + 1,
    tour: { id: walkCount + 1, doors },
  });
  const walkNext = () => {
    const walkToNextHouse = (previous: LaneState) =>
      previous.visited >= count
        ? previous
        : { ...previous, visited: previous.visited + 1, ...walk(previous, [previous.visited]) };
    return setState(walkToNextHouse);
  };
  const walkAll = () => {
    const walkToEveryHouse = (previous: LaneState) =>
      previous.visited >= count
        ? previous
        : { ...previous, visited: count, ...walk(previous, range(previous.visited, count)) };
    return setState(walkToEveryHouse);
  };
  const reset = () => {
    const returnHome = (previous: LaneState) => ({ ...previous, ...home });
    return setState(returnHome);
  };

  const bar = useMemo(() => nobodysList(state.grid), [state.grid]);
  const shorts = useMemo(() => map(take(names.houses, count), "short"), [names.houses, count]);
  const view: LaneView = useMemo(
    () => ({ grid: state.grid, bar, picked: state.picked, visited: state.visited, tour: state.tour }),
    [state.grid, bar, state.picked, state.visited, state.tour]
  );
  return { state, count, bar, shorts, view, choose, pick, toggle, walkNext, walkAll, reset };
}
