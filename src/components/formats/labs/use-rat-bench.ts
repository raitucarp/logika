"use client";

import { useMemo, useState } from "react";
import { filter, find, map, size } from "lodash-es";
import type { RatBenchConfig } from "@/data/schema/rationals-lab";
import { fill } from "./inv-math";
import { benchLayout } from "./rat-bench-layout";
import type { BenchSpec } from "./rat-bench-scene";
import type { RatWriters } from "./rat-text";

interface BenchState {
  readonly setId: string;
  readonly isSorted: boolean;
  readonly picked: number | null;
}

/** The bench's state: which order of glasses, grouped on trays or not, and which glass was clicked. */
export function useRatBench(config: RatBenchConfig, w: RatWriters) {
  const [state, setState] = useState<BenchState>({ setId: config.sets[0]?.id ?? "", isSorted: false, picked: null });
  const set = find(config.sets, { id: state.setId }) ?? config.sets[0];
  const glasses = useMemo(() => set?.glasses ?? [], [set]);
  const layout = useMemo(() => benchLayout(glasses), [glasses]);

  const spec: BenchSpec = useMemo(
    () => ({
      glasses,
      glassTags: map(glasses, (g) => w.stagePair(g)),
      trayTags: map(layout.trays, ({ simplest }) => w.stageValue(simplest)),
    }),
    [glasses, layout, w]
  );

  const chooseSet = (setId: string) => setState({ setId, isSorted: false, picked: null });
  const toggleSort = () => setState((s) => ({ ...s, isSorted: !s.isSorted }));
  const pick = (i: number) => setState((s) => ({ ...s, picked: s.picked === i ? null : i }));

  const pickedSpot = state.picked === null ? null : layout.spots[state.picked];
  const others = pickedSpot ? filter(layout.spots, ({ key }, i) => key === pickedSpot.key && i !== state.picked) : [];
  const pickedLine = pickedSpot
    ? fill(size(others) > 0 ? config.pickedLine : config.aloneLine, {
        pair: w.pair(pickedSpot.pair),
        others: w.pairs(map(others, "pair")),
        cls: w.value(pickedSpot.pair),
      })
    : null;
  const tag = pickedSpot ? fill(config.stageTag, { pair: w.stagePair(pickedSpot.pair), frac: w.stageValue(pickedSpot.pair) }) : null;

  return { ...state, set, layout, spec, pickedLine, tag, chooseSet, toggleSort, pick };
}
