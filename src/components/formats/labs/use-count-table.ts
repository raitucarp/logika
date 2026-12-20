"use client";

import { useMemo, useState } from "react";
import { find, map, take } from "lodash-es";
import type { CountNames, CountTableConfiguration } from "@/data/schema/cantor-lab";
import {
  distinctLists,
  emptyGrid,
  gridOf,
  isSelfGrid,
  nobodysList,
  randomGrid,
  resizeGrid,
  selfGrid,
  toggleCell,
  type Grid,
} from "./count-math";

interface TableState {
  readonly houseCount: number;
  readonly grid: Grid;
  /** The preset last chosen; null once a list is edited by hand or drawn at random. */
  readonly presetId: string | null;
  /** How many houses of the list nobody holds are decided so far (0 … n). */
  readonly built: number;
  /** The house whose list is compared with the list nobody holds. */
  readonly compare: number | null;
}

const buildNextEntry = (previous: TableState) => ({
  ...previous,
  built: Math.min(previous.houseCount, previous.built + 1),
});
const buildEveryEntry = (previous: TableState) => ({ ...previous, built: previous.houseCount });

/** Mpok Romlah's sheet: the kampung's size, every house's guest list, how far the list nobody holds is built, and the compared row. */
export function useCountTable(configuration: CountTableConfiguration, names: CountNames) {
  const first = configuration.presets[0];
  const initialHouseCount = configuration.sizes[0] ?? 4;
  const createInitialState = () => ({
    houseCount: initialHouseCount,
    grid: first ? gridOf(names.houses, initialHouseCount, first.lists) : emptyGrid(initialHouseCount),
    presetId: first?.id ?? null,
    built: 0,
    compare: null,
  });
  const [state, setState] = useState<TableState>(createInitialState);
  const fresh = { built: 0, compare: null };

  const setSize = (houseCount: number) => {
    const resizeKampung = (previous: TableState) => {
      const preset = find(configuration.presets, { id: previous.presetId ?? "" });
      return {
        ...previous,
        ...fresh,
        houseCount,
        grid: preset ? gridOf(names.houses, houseCount, preset.lists) : resizeGrid(previous.grid, houseCount),
      };
    };
    return setState(resizeKampung);
  };
  const choose = (id: string) => {
    const choosePreset = (previous: TableState) => {
      const preset = find(configuration.presets, { id });
      return preset
        ? { ...previous, ...fresh, presetId: id, grid: gridOf(names.houses, previous.houseCount, preset.lists) }
        : previous;
    };
    return setState(choosePreset);
  };
  const random = () => {
    const fillRandomGrid = (previous: TableState) => ({
      ...previous,
      ...fresh,
      presetId: null,
      grid: randomGrid(previous.houseCount),
    });
    return setState(fillRandomGrid);
  };
  const onlySelf = () => {
    const fillSelfGrid = (previous: TableState) => ({
      ...previous,
      ...fresh,
      presetId: null,
      grid: selfGrid(previous.houseCount),
    });
    return setState(fillSelfGrid);
  };
  const clear = () => {
    const clearGrid = (previous: TableState) => ({
      ...previous,
      ...fresh,
      presetId: null,
      grid: emptyGrid(previous.houseCount),
    });
    return setState(clearGrid);
  };
  const toggle = (x: number, y: number) => {
    const toggleGuest = (previous: TableState) => ({
      ...previous,
      presetId: null,
      grid: toggleCell(previous.grid, x, y),
    });
    return setState(toggleGuest);
  };
  const buildNext = () => setState(buildNextEntry);
  const buildAll = () => setState(buildEveryEntry);
  const pickRow = (x: number) => {
    const updateCompare = (previous: TableState) => ({ ...previous, compare: previous.compare === x ? null : x });
    return setState(updateCompare);
  };

  const shorts = useMemo(() => map(take(names.houses, state.houseCount), "short"), [names.houses, state.houseCount]);
  const bar = useMemo(() => nobodysList(state.grid), [state.grid]);
  return {
    state,
    shorts,
    bar,
    isDone: state.built >= state.houseCount,
    held: distinctLists(state.grid),
    isSelfListed: isSelfGrid(state.grid),
    setSize,
    choose,
    random,
    onlySelf,
    clear,
    toggle,
    buildNext,
    buildAll,
    pickRow,
  };
}
