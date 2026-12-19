"use client";

import { useState } from "react";
import { filter, find, isEqual, some } from "lodash-es";
import { match } from "ts-pattern";
import type { RatLatticeConfig } from "@/data/schema/rationals-lab";
import { classIn, isPair, sameRatio, type RatPair } from "./rat-math";

interface LatticeState {
  /** Up to two picked pairs: the first lights its class gold, the second is checked against it. */
  readonly picks: RatPair[];
  /** The a of a clicked point on the forbidden row b = 0, if that was the last click. */
  readonly forbidden: number | null;
  readonly presetId: string | null;
}

/** The lattice's state: which pairs were picked, the classes they light, and how the two compare. */
export function useRatLattice(config: RatLatticeConfig) {
  const [state, setState] = useState<LatticeState>({ picks: [], forbidden: null, presetId: null });
  const win = { min: -config.size, max: config.size };
  const [first, second] = state.picks;
  const firstClass = first ? classIn(first, win) : [];
  const isSame = first && second ? sameRatio(first, second) : null;
  const secondClass = second && !isSame ? classIn(second, win) : [];

  const click = (p: RatPair) =>
    setState((s) =>
      match(s)
        .when(() => !isPair(p), () => ({ ...s, forbidden: p.a, presetId: null }))
        .when(({ picks }) => some(picks, (q) => isEqual(q, p)), ({ picks }) => ({ picks: filter(picks, (q) => !isEqual(q, p)), forbidden: null, presetId: null }))
        .otherwise(({ picks }) => ({ picks: picks.length >= 2 ? [p] : [...picks, p], forbidden: null, presetId: null }))
    );

  const choosePreset = (id: string) => {
    const preset = find(config.presets, { id });
    if (!preset) return;
    setState({ picks: preset.second ? [preset.first, preset.second] : [preset.first], forbidden: null, presetId: id });
  };
  const clear = () => setState({ picks: [], forbidden: null, presetId: null });
  const preset = state.presetId ? find(config.presets, { id: state.presetId }) : undefined;

  return { ...state, win, first, second, firstClass, secondClass, isSame, preset, click, choosePreset, clear };
}

export type RatLattice = ReturnType<typeof useRatLattice>;
