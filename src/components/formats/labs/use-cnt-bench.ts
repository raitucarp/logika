"use client";

import { useMemo, useState } from "react";
import { find, includes, map, take } from "lodash-es";
import type { CntArrow, CntBenchConfig, CntHouse, CntPairPreset } from "@/data/schema/cantor-lab";
import { compareOf, reverseArrows } from "./cnt-bench-math";
import { toggleArrow } from "./fnb-function-math";
import { firstKeepers, keepersOf, randomKeepers, trapOf } from "./cnt-trap-math";

export type CntBenchMode = "compare" | "trap";

interface BenchState {
  mode: CntBenchMode;
  presetId: string;
  /** Whether A and B were swapped (to test whether ⪯ turns round). */
  swapped: boolean;
  arrows: CntArrow[];
  /** The member of A picked first; the next click on B draws (or rubs out) the arrow. */
  picked: string | null;
  n: number;
  /** keepers[B] = the house given list B (a bitmask). */
  keepers: number[];
}

/** Babe Sanip's bench: arrows between two sets for comparing sizes, and Bang Jali's assignment of a house to every list. */
export function useCntBench(config: CntBenchConfig, houses: CntHouse[]) {
  const presets = config.compare.presets;
  const n0 = config.trap.sizes[0] ?? 2;
  /** The ready-made handing out of a lane of n houses, or list B to house B mod n. */
  const startKeepers = (n: number) => {
    const example = find(config.trap.examples, { n });
    return example ? keepersOf(map(take(houses, n), "id"), example.keepers) : firstKeepers(n);
  };
  const [state, setState] = useState<BenchState>(() => ({
    mode: "compare",
    presetId: presets[0]?.id ?? "",
    swapped: false,
    arrows: presets[0]?.arrows ?? [],
    picked: null,
    n: n0,
    keepers: startKeepers(n0),
  }));
  const preset: CntPairPreset | undefined = find(presets, { id: state.presetId }) ?? presets[0];
  const a = useMemo(() => (state.swapped ? preset?.b : preset?.a) ?? [], [preset, state.swapped]);
  const b = useMemo(() => (state.swapped ? preset?.a : preset?.b) ?? [], [preset, state.swapped]);
  const report = useMemo(() => compareOf(map(a, "id"), map(b, "id"), state.arrows), [a, b, state.arrows]);
  const trap = useMemo(() => trapOf(state.n, state.keepers), [state.n, state.keepers]);
  const fixed = Boolean(preset?.infinite);

  const setMode = (mode: CntBenchMode) => setState((s) => ({ ...s, mode, picked: null }));
  const choose = (id: string) =>
    setState((s) => ({ ...s, presetId: id, swapped: false, arrows: find(presets, { id })?.arrows ?? [], picked: null }));
  const swap = () => setState((s) => ({ ...s, swapped: !s.swapped, arrows: reverseArrows(s.arrows), picked: null }));
  const clear = () => setState((s) => ({ ...s, arrows: [], picked: null }));
  const pickA = (id: string) => {
    if (!fixed && includes(map(a, "id"), id)) setState((s) => ({ ...s, picked: s.picked === id ? null : id }));
  };
  const pickB = (id: string) =>
    setState((s) => (s.picked === null || fixed ? s : { ...s, arrows: toggleArrow(s.arrows, s.picked, id), picked: null }));

  const setSize = (n: number) => setState((s) => ({ ...s, n, keepers: startKeepers(n) }));
  const setKeeper = (list: number, house: number) =>
    setState((s) => ({ ...s, keepers: map(s.keepers, (k, i) => (i === list ? house : k)) }));
  const shuffle = () => setState((s) => ({ ...s, keepers: randomKeepers(s.n) }));

  return { state, preset, a, b, report, trap, fixed, setMode, choose, swap, clear, pickA, pickB, setSize, setKeeper, shuffle, hasExample: Boolean(find(config.trap.examples, { n: state.n })) };
}
