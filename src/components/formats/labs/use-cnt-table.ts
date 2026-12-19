"use client";

import { useMemo, useState } from "react";
import { find, map, take } from "lodash-es";
import type { CntNames, CntTableConfig } from "@/data/schema/cantor-lab";
import { distinctLists, emptyGrid, gridOf, isSelfGrid, nobodysList, randomGrid, resizeGrid, selfGrid, toggleCell, type Grid } from "./cnt-math";

interface TableState {
  readonly n: number;
  readonly grid: Grid;
  /** The preset last chosen; null once a list is edited by hand or drawn at random. */
  readonly presetId: string | null;
  /** How many houses of the list nobody holds are decided so far (0 … n). */
  readonly built: number;
  /** The house whose list is compared with the list nobody holds. */
  readonly compare: number | null;
}

/** Mpok Romlah's sheet: the kampung's size, every house's guest list, how far the list nobody holds is built, and the compared row. */
export function useCntTable(config: CntTableConfig, names: CntNames) {
  const first = config.presets[0];
  const n0 = config.sizes[0] ?? 4;
  const [state, setState] = useState<TableState>(() => ({
    n: n0,
    grid: first ? gridOf(names.houses, n0, first.lists) : emptyGrid(n0),
    presetId: first?.id ?? null,
    built: 0,
    compare: null,
  }));
  const fresh = { built: 0, compare: null };

  const setSize = (n: number) =>
    setState((s) => {
      const preset = find(config.presets, { id: s.presetId ?? "" });
      return { ...s, ...fresh, n, grid: preset ? gridOf(names.houses, n, preset.lists) : resizeGrid(s.grid, n) };
    });
  const choose = (id: string) =>
    setState((s) => {
      const preset = find(config.presets, { id });
      return preset ? { ...s, ...fresh, presetId: id, grid: gridOf(names.houses, s.n, preset.lists) } : s;
    });
  const random = () => setState((s) => ({ ...s, ...fresh, presetId: null, grid: randomGrid(s.n) }));
  const onlySelf = () => setState((s) => ({ ...s, ...fresh, presetId: null, grid: selfGrid(s.n) }));
  const clear = () => setState((s) => ({ ...s, ...fresh, presetId: null, grid: emptyGrid(s.n) }));
  const toggle = (x: number, y: number) => setState((s) => ({ ...s, presetId: null, grid: toggleCell(s.grid, x, y) }));
  const buildNext = () => setState((s) => ({ ...s, built: Math.min(s.n, s.built + 1) }));
  const buildAll = () => setState((s) => ({ ...s, built: s.n }));
  const pickRow = (x: number) => setState((s) => ({ ...s, compare: s.compare === x ? null : x }));

  const shorts = useMemo(() => map(take(names.houses, state.n), "short"), [names.houses, state.n]);
  const bar = useMemo(() => nobodysList(state.grid), [state.grid]);
  return {
    state,
    shorts,
    bar,
    isDone: state.built >= state.n,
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
