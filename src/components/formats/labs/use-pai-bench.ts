"use client";

import { useState } from "react";
import { clamp } from "lodash-es";
import type { PaiBenchConfig, PaiDrawer } from "@/data/schema/pairing-lab";
import { decode, tri, zigzag } from "./pai-math";

export type PaiBenchMode = "encode" | "decode";

export interface PaiBenchState {
  readonly mode: PaiBenchMode;
  /** The drawer Bu Darmi names by row and column. */
  readonly target: PaiDrawer;
  /** How many drawers have been counted along the zig-zag (the last one carries number count − 1). */
  readonly count: number;
  /** The code Bu Darmi names instead. */
  readonly code: number;
  readonly shouldShowAll: boolean;
}

/** Ledger bench state: a drawer to encode with its zig-zag count, or a code to decode. */
export function usePaiBench(config: PaiBenchConfig) {
  const [state, setState] = useState<PaiBenchState>(() => ({
    mode: "encode",
    target: config.start,
    count: 0,
    code: config.code.start,
    shouldShowAll: false,
  }));
  const countLimit = Math.max(zigzag(state.target) + 1, tri(config.size));

  const setMode = (mode: PaiBenchMode) => setState((s) => ({ ...s, mode }));
  const toggleAll = () => setState((s) => ({ ...s, shouldShowAll: !s.shouldShowAll }));
  const setCount = (count: number) => setState((s) => ({ ...s, count: clamp(count, 0, countLimit) }));
  const setCode = (code: number) => setState((s) => ({ ...s, code: clamp(code, config.code.min, config.code.max) }));
  /** A click picks the drawer to encode, or (when decoding) asks for that drawer's own code. */
  const pick = (p: PaiDrawer) =>
    setState((s) =>
      s.mode === "encode"
        ? { ...s, target: p, count: 0 }
        : { ...s, code: clamp(zigzag(p), config.code.min, config.code.max) }
    );

  return { state, countLimit, decoded: decode(state.code), setMode, toggleAll, setCount, setCode, pick };
}
