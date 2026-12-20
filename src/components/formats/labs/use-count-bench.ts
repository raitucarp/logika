"use client";

import { useMemo, useState } from "react";
import { find, includes, map, take } from "lodash-es";
import type { CountArrow, CountBenchConfiguration, CountHouse, CountPairPreset } from "@/data/schema/cantor-lab";
import { compareOf, reverseArrows } from "./count-bench-math";
import { toggleArrow } from "./function-basics-function-math";
import { firstKeepers, keepersOf, randomKeepers, trapOf } from "./count-trap-math";

export type CountBenchMode = "compare" | "trap";

interface BenchState {
  readonly mode: CountBenchMode;
  readonly presetId: string;
  /** Whether A and B were swapped (to test whether ⪯ turns round). */
  readonly isSwapped: boolean;
  readonly arrows: CountArrow[];
  /** The member of A picked first; the next click on B draws (or rubs out) the arrow. */
  readonly picked: string | null;
  readonly houseCount: number;
  /** keepers[B] = the house given list B (a bitmask). */
  readonly keepers: number[];
}

const swapArrows = (previous: BenchState) => ({
  ...previous,
  isSwapped: !previous.isSwapped,
  arrows: reverseArrows(previous.arrows),
  picked: null,
});
const updateArrowsAndPicked = (previous: BenchState) => ({ ...previous, arrows: [], picked: null });
const shuffleKeepers = (previous: BenchState) => ({ ...previous, keepers: randomKeepers(previous.houseCount) });

/** Babe Sanip's bench: arrows between two sets for comparing sizes, and Bang Jali's assignment of a house to every list. */
export function useCountBench(configuration: CountBenchConfiguration, houses: CountHouse[]) {
  const presets = configuration.compare.presets;
  const initialHouseCount = configuration.trap.sizes[0] ?? 2;
  /** The ready-made handing out of a lane of n houses, or list B to house B mod n. */
  const startKeepers = (houseCount: number) => {
    const example = find(configuration.trap.examples, { houseCount });
    return example ? keepersOf(map(take(houses, houseCount), "id"), example.keepers) : firstKeepers(houseCount);
  };
  const createInitialState = (): BenchState => ({
    mode: "compare",
    presetId: presets[0]?.id ?? "",
    isSwapped: false,
    arrows: presets[0]?.arrows ?? [],
    picked: null,
    houseCount: initialHouseCount,
    keepers: startKeepers(initialHouseCount),
  });
  const [state, setState] = useState<BenchState>(createInitialState);
  const preset: CountPairPreset | undefined = find(presets, { id: state.presetId }) ?? presets[0];
  const first = useMemo(
    () => (state.isSwapped ? preset?.secondSet : preset?.firstSet) ?? [],
    [preset, state.isSwapped]
  );
  const second = useMemo(
    () => (state.isSwapped ? preset?.firstSet : preset?.secondSet) ?? [],
    [preset, state.isSwapped]
  );
  const report = useMemo(
    () => compareOf(map(first, "id"), map(second, "id"), state.arrows),
    [first, second, state.arrows]
  );
  const trap = useMemo(() => trapOf(state.houseCount, state.keepers), [state.houseCount, state.keepers]);
  const isFixed = Boolean(preset?.infinite);

  const setMode = (mode: CountBenchMode) => {
    const updateModeAndPicked = (previous: BenchState) => ({ ...previous, mode, picked: null });
    return setState(updateModeAndPicked);
  };
  const choose = (id: string) => {
    const choosePreset = (previous: BenchState) => ({
      ...previous,
      presetId: id,
      isSwapped: false,
      arrows: find(presets, { id })?.arrows ?? [],
      picked: null,
    });
    return setState(choosePreset);
  };
  const swap = () => setState(swapArrows);
  const clear = () => setState(updateArrowsAndPicked);
  const pickFirst = (id: string) => {
    if (!isFixed && includes(map(first, "id"), id)) {
      const updatePicked = (previous: BenchState) => ({ ...previous, picked: previous.picked === id ? null : id });
      setState(updatePicked);
    }
  };
  const pickSecond = (id: string) => {
    const linkPickedArrow = (previous: BenchState) =>
      previous.picked === null || isFixed
        ? previous
        : { ...previous, arrows: toggleArrow(previous.arrows, previous.picked, id), picked: null };
    return setState(linkPickedArrow);
  };

  const setSize = (houseCount: number) => {
    const updateHouseCountAndKeepers = (previous: BenchState) => ({
      ...previous,
      houseCount,
      keepers: startKeepers(houseCount),
    });
    return setState(updateHouseCountAndKeepers);
  };
  const setKeeper = (list: number, house: number) => {
    const assignKeeper = (previous: BenchState) => {
      const createKeeper = (keeper: number, index: number) => (index === list ? house : keeper);
      return { ...previous, keepers: map(previous.keepers, createKeeper) };
    };
    return setState(assignKeeper);
  };
  const shuffle = () => setState(shuffleKeepers);

  return {
    state,
    preset,
    first,
    second,
    report,
    trap,
    isFixed,
    setMode,
    choose,
    swap,
    clear,
    pickFirst,
    pickSecond,
    setSize,
    setKeeper,
    shuffle,
    hasExample: Boolean(find(configuration.trap.examples, { houseCount: state.houseCount })),
  };
}
