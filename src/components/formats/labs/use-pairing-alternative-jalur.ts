"use client";

import { useMemo, useState } from "react";
import { clamp } from "lodash-es";
import type { PairingAlternativeJalurConfiguration } from "@/data/schema/pairing-alt-lab";
import type { JalurMode, JalurView } from "./pairing-alternative-jalur-motion";

interface JalurState {
  readonly mode: JalurMode;
  readonly seat: number;
  readonly called: number | null;
  readonly callId: number;
}

const updateCalled = (previous: JalurState) => ({ ...previous, called: null });

/** The 3D jalur's state: which seating (h or j), the seat chosen on the slider, and the seat Sari last called. */
export function usePairingAlternativeJalur(configuration: PairingAlternativeJalurConfiguration) {
  const [state, setState] = useState<JalurState>({ mode: "h", seat: 10, called: null, callId: 0 });
  const callSeat =
    (seat: number) =>
    (previousState: JalurState): JalurState => ({
      ...previousState,
      seat,
      called: seat,
      callId: previousState.callId + 1,
    });

  const setSeat = (seat: number) => {
    const updateSeat = (previous: JalurState) => ({ ...previous, seat: clamp(seat, 1, configuration.seats) });
    return setState(updateSeat);
  };
  const call = () => {
    const callChosenSeat = (previous: JalurState) => callSeat(previous.seat)(previous);
    return setState(callChosenSeat);
  };
  const pick = (seat: number) => {
    const toggleCalledSeat = (previous: JalurState) =>
      previous.called === seat ? { ...previous, called: null } : callSeat(seat)(previous);
    return setState(toggleCalledSeat);
  };
  const sitAll = () => setState(updateCalled);
  const setMode = (mode: JalurMode) => {
    const updateMode = (previous: JalurState) => ({ ...previous, mode });
    return setState(updateMode);
  };

  const view: JalurView = useMemo(
    () => ({ mode: state.mode, called: state.called, callId: state.callId, emptyTag: configuration.emptyTag }),
    [state.mode, state.called, state.callId, configuration.emptyTag]
  );

  return { state, view, setSeat, call, pick, sitAll, setMode };
}
