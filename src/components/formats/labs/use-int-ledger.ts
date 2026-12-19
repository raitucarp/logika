"use client";

import { useState } from "react";
import { filter, find, findIndex, isEqual, size as countOf } from "lodash-es";
import type { IntLedgerConfig, IntSlip } from "@/data/schema/integers-lab";

interface LedgerState {
  readonly presetId: string | null;
  readonly picks: IntSlip[];
  readonly hover: IntSlip | null;
}

/** At most this many slips are picked at once (A, B, C: enough for transitivity). */
const MAX_PICKS = 3;

/**
 * Picking a slip appends it (A, then B, then C); picking a picked slip puts it back; a fourth pick starts over.
 * Presets lay their own picks.
 */
export function nextPicks(picks: IntSlip[], s: IntSlip) {
  const at = findIndex(picks, (p) => isEqual(p, s));
  if (at >= 0) return filter(picks, (_, i) => i !== at);
  return countOf(picks) >= MAX_PICKS ? [s] : [...picks, s];
}

/** The ledger board's state: the picked slips and the slip under the pointer. */
export function useIntLedger(config: IntLedgerConfig) {
  const first = config.presets[0];
  const [state, setState] = useState<LedgerState>({ presetId: first?.id ?? null, picks: first?.picks ?? [], hover: null });
  const preset = find(config.presets, { id: state.presetId ?? "" }) ?? null;

  const choosePreset = (id: string) =>
    setState((s) => ({ ...s, presetId: id, picks: find(config.presets, { id })?.picks ?? [] }));
  const pick = (p: IntSlip) => setState((s) => ({ ...s, presetId: null, picks: nextPicks(s.picks, p) }));
  const hover = (p: IntSlip | null) => setState((s) => (isEqual(s.hover, p) ? s : { ...s, hover: p }));
  const clear = () => setState((s) => ({ ...s, presetId: null, picks: [] }));

  return { preset, picks: state.picks, hovered: state.hover, choosePreset, pick, hover, clear };
}
