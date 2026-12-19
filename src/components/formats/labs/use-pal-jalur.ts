"use client";

import { useMemo, useState } from "react";
import { clamp } from "lodash-es";
import type { PalJalurConfig } from "@/data/schema/pairing-alt-lab";
import type { JalurMode, JalurView } from "./pal-jalur-motion";

interface JalurState {
  readonly mode: JalurMode;
  readonly seat: number;
  readonly called: number | null;
  readonly callId: number;
}

/** The 3D jalur's state: which seating (h or j), the seat chosen on the slider, and the seat Sari last called. */
export function usePalJalur(config: PalJalurConfig) {
  const [state, setState] = useState<JalurState>({ mode: "h", seat: 10, called: null, callId: 0 });
  const callSeat = (seat: number) => (s: JalurState): JalurState => ({ ...s, seat, called: seat, callId: s.callId + 1 });

  const setSeat = (seat: number) => setState((s) => ({ ...s, seat: clamp(seat, 1, config.seats) }));
  const call = () => setState((s) => callSeat(s.seat)(s));
  const pick = (seat: number) => setState((s) => (s.called === seat ? { ...s, called: null } : callSeat(seat)(s)));
  const sitAll = () => setState((s) => ({ ...s, called: null }));
  const setMode = (mode: JalurMode) => setState((s) => ({ ...s, mode }));

  const view: JalurView = useMemo(
    () => ({ mode: state.mode, called: state.called, callId: state.callId, emptyTag: config.emptyTag }),
    [state.mode, state.called, state.callId, config.emptyTag]
  );

  return { state, view, setSeat, call, pick, sitAll, setMode };
}
