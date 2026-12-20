"use client";

import { useState } from "react";
import { clamp } from "lodash-es";
import type { PairingBenchConfiguration, PairingDrawer } from "@/data/schema/pairing-lab";
import { decode, triangle, zigzag } from "./pairing-math";

export type PairingBenchMode = "encode" | "decode";

export interface PairingBenchState {
  readonly mode: PairingBenchMode;
  /** The drawer Bu Darmi names by row and column. */
  readonly target: PairingDrawer;
  /** How many drawers have been counted along the zig-zag (the last one carries number count − 1). */
  readonly count: number;
  /** The code Bu Darmi names instead. */
  readonly code: number;
  readonly shouldShowAll: boolean;
}

const updateShouldShowAll = (previous: PairingBenchState) => ({ ...previous, shouldShowAll: !previous.shouldShowAll });

/** Ledger bench state: a drawer to encode with its zig-zag count, or a code to decode. */
export function usePairingBench(configuration: PairingBenchConfiguration) {
  const createInitialState = (): PairingBenchState => ({
    mode: "encode",
    target: configuration.start,
    count: 0,
    code: configuration.code.start,
    shouldShowAll: false,
  });
  const [state, setState] = useState<PairingBenchState>(createInitialState);
  const countLimit = Math.max(zigzag(state.target) + 1, triangle(configuration.size));

  const setMode = (mode: PairingBenchMode) => {
    const updateMode = (previous: PairingBenchState) => ({ ...previous, mode });
    return setState(updateMode);
  };
  const toggleAll = () => setState(updateShouldShowAll);
  const setCount = (count: number) => {
    const updateCount = (previous: PairingBenchState) => ({ ...previous, count: clamp(count, 0, countLimit) });
    return setState(updateCount);
  };
  const setCode = (code: number) => {
    const updateCode = (previous: PairingBenchState) => ({
      ...previous,
      code: clamp(code, configuration.code.min, configuration.code.max),
    });
    return setState(updateCode);
  };
  /** A click picks the drawer to encode, or (when decoding) asks for that drawer's own code. */
  const pick = (drawer: PairingDrawer) => {
    const updateState = (previous: PairingBenchState) =>
      previous.mode === "encode"
        ? { ...previous, target: drawer, count: 0 }
        : { ...previous, code: clamp(zigzag(drawer), configuration.code.min, configuration.code.max) };
    return setState(updateState);
  };

  return { state, countLimit, decoded: decode(state.code), setMode, toggleAll, setCount, setCode, pick };
}
