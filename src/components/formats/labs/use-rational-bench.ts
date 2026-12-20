"use client";

import { useMemo, useState } from "react";
import { filter, find, map, size } from "lodash-es";
import type { RationalBenchConfiguration, RationalPairData } from "@/data/schema/rationals-lab";
import { fill } from "./inverse-math-text";
import { benchLayout } from "./rational-bench-layout";
import type { BenchSpecification } from "./rational-bench-scene";
import type { RationalWriters } from "./rational-text";
import type { BenchSpot, BenchTray } from "./rational-bench-layout";

interface BenchState {
  readonly setId: string;
  readonly isSorted: boolean;
  readonly picked: number | null;
}

const updateIsSorted = (previous: BenchState) => ({ ...previous, isSorted: !previous.isSorted });

/** The bench's state: which order of glasses, grouped on trays or not, and which glass was clicked. */
export function useRationalBench(configuration: RationalBenchConfiguration, writers: RationalWriters) {
  const [state, setState] = useState<BenchState>({
    setId: configuration.sets[0]?.id ?? "",
    isSorted: false,
    picked: null,
  });
  const set = find(configuration.sets, { id: state.setId }) ?? configuration.sets[0];
  const glasses = useMemo(() => set?.glasses ?? [], [set]);
  const layout = useMemo(() => benchLayout(glasses), [glasses]);

  const specification: BenchSpecification = useMemo(() => {
    const createGlassTag = (glass: RationalPairData) => writers.stagePair(glass);
    const createTrayTag = ({ simplest }: BenchTray) => writers.stageValue(simplest);
    return {
      glasses,
      glassTags: map(glasses, createGlassTag),
      trayTags: map(layout.trays, createTrayTag),
    };
  }, [glasses, layout, writers]);

  const chooseSet = (setId: string) => setState({ setId, isSorted: false, picked: null });
  const toggleSort = () => setState(updateIsSorted);
  const pick = (index: number) => {
    const updatePicked = (previous: BenchState) => ({ ...previous, picked: previous.picked === index ? null : index });
    return setState(updatePicked);
  };

  const pickedSpot = state.picked === null ? null : layout.spots[state.picked];
  const isSameGlassElsewhere = ({ key }: BenchSpot, index: number) => key === pickedSpot?.key && index !== state.picked;
  const others = pickedSpot ? filter(layout.spots, isSameGlassElsewhere) : [];
  const pickedLine = pickedSpot
    ? fill(size(others) > 0 ? configuration.pickedLine : configuration.aloneLine, {
        pair: writers.pair(pickedSpot.pair),
        others: writers.pairs(map(others, "pair")),
        cls: writers.value(pickedSpot.pair),
      })
    : null;
  const tag = pickedSpot
    ? fill(configuration.stageTag, {
        pair: writers.stagePair(pickedSpot.pair),
        frac: writers.stageValue(pickedSpot.pair),
      })
    : null;

  return { ...state, set, layout, specification, pickedLine, tag, chooseSet, toggleSort, pick };
}
