"use client";

import { useState } from "react";
import { filter, find, findIndex, isEqual, size as countOf } from "lodash-es";
import type { IntegerLedgerConfiguration, IntegerSlip } from "@/data/schema/integers-lab";

interface LedgerState {
  readonly presetId: string | null;
  readonly picks: IntegerSlip[];
  readonly hover: IntegerSlip | null;
}

/** At most this many slips are picked at once (A, B, C: enough for transitivity). */
const MAX_PICKS = 3;

/**
 * Picking a slip appends it (A, then B, then C); picking a picked slip puts it back; a fourth pick starts over.
 * Presets lay their own picks.
 */
export function nextPicks(picks: IntegerSlip[], slip: IntegerSlip) {
  const isEqualPick = (pick: IntegerSlip) => isEqual(pick, slip);
  const at = findIndex(picks, isEqualPick);
  if (at >= 0) {
    const isOtherPick = (_: IntegerSlip, index: number) => index !== at;
    return filter(picks, isOtherPick);
  }
  return countOf(picks) >= MAX_PICKS ? [slip] : [...picks, slip];
}

const clearPicks = (previous: LedgerState) => ({ ...previous, presetId: null, picks: [] });

/** The ledger board's state: the picked slips and the slip under the pointer. */
export function useIntegerLedger(configuration: IntegerLedgerConfiguration) {
  const first = configuration.presets[0];
  const [state, setState] = useState<LedgerState>({
    presetId: first?.id ?? null,
    picks: first?.picks ?? [],
    hover: null,
  });
  const preset = find(configuration.presets, { id: state.presetId ?? "" }) ?? null;

  const choosePreset = (id: string) => {
    const layPresetPicks = (previous: LedgerState) => ({
      ...previous,
      presetId: id,
      picks: find(configuration.presets, { id })?.picks ?? [],
    });
    return setState(layPresetPicks);
  };
  const pick = (slip: IntegerSlip) => {
    const addPickedSlip = (previous: LedgerState) => ({
      ...previous,
      presetId: null,
      picks: nextPicks(previous.picks, slip),
    });
    return setState(addPickedSlip);
  };
  const hover = (slip: IntegerSlip | null) => {
    const updateState = (previous: LedgerState) =>
      isEqual(previous.hover, slip) ? previous : { ...previous, hover: slip };
    return setState(updateState);
  };
  const clear = () => setState(clearPicks);

  return { preset, picks: state.picks, hovered: state.hover, choosePreset, pick, hover, clear };
}
