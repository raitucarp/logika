"use client";

import { useState } from "react";
import { filter, find, isEqual, some } from "lodash-es";
import { match } from "ts-pattern";
import type { RationalLatticeConfiguration } from "@/data/schema/rationals-lab";
import { classIn, isPair, sameRatio, type RationalPair } from "./rational-math";

interface LatticeState {
  /** Up to two picked pairs: the first lights its class gold, the second is checked against it. */
  readonly picks: RationalPair[];
  /** The a of a clicked point on the forbidden row b = 0, if that was the last click. */
  readonly forbidden: number | null;
  readonly presetId: string | null;
}

/** The lattice's state: which pairs were picked, the classes they light, and how the two compare. */
export function useRationalLattice(configuration: RationalLatticeConfiguration) {
  const [state, setState] = useState<LatticeState>({ picks: [], forbidden: null, presetId: null });
  const win = { min: -configuration.size, max: configuration.size };
  const [first, second] = state.picks;
  const firstClass = first ? classIn(first, win) : [];
  const isSame = first && second ? sameRatio(first, second) : null;
  const secondClass = second && !isSame ? classIn(second, win) : [];

  const click = (pair: RationalPair) => {
    const updateState = (previous: LatticeState) => {
      const isNotPairPair = () => !isPair(pair);
      const whenNotPairPair = () => ({ ...previous, forbidden: pair.numerator, presetId: null });
      const hasPickedPair = ({ picks }: LatticeState) => {
        const isEqualPick = (pick: RationalPair) => isEqual(pick, pair);
        return some(picks, isEqualPick);
      };
      const unpickPair = ({ picks }: LatticeState) => {
        const isNotEqualPick = (pick: RationalPair) => !isEqual(pick, pair);
        return { picks: filter(picks, isNotEqualPick), forbidden: null, presetId: null };
      };
      const pickPair = ({ picks }: LatticeState) => ({
        picks: picks.length >= 2 ? [pair] : [...picks, pair],
        forbidden: null,
        presetId: null,
      });
      return match(previous).when(isNotPairPair, whenNotPairPair).when(hasPickedPair, unpickPair).otherwise(pickPair);
    };
    return setState(updateState);
  };

  const choosePreset = (id: string) => {
    const preset = find(configuration.presets, { id });
    if (!preset) return;
    setState({ picks: preset.second ? [preset.first, preset.second] : [preset.first], forbidden: null, presetId: id });
  };
  const clear = () => setState({ picks: [], forbidden: null, presetId: null });
  const preset = state.presetId ? find(configuration.presets, { id: state.presetId }) : undefined;

  return { ...state, win, first, second, firstClass, secondClass, isSame, preset, click, choosePreset, clear };
}

export type RationalLattice = ReturnType<typeof useRationalLattice>;
