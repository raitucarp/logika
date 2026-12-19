"use client";

import { useState } from "react";
import { clamp } from "lodash-es";
import { match } from "ts-pattern";
import type { PalSplitConfig } from "@/data/schema/pairing-alt-lab";
import { rowerAt, seatOf } from "./pal-math";

export type PalSplitMode = "decode" | "encode";

/** Splitting bench state: a seat (or code) to read back, or a rower ⟨n, m⟩ to seat. */
export function usePalSplit(config: PalSplitConfig) {
  const [mode, setMode] = useState<PalSplitMode>("decode");
  const [isCodeUsed, setUseCode] = useState(false);
  const [seat, setSeatRaw] = useState(config.seat.start);
  const [n, setNRaw] = useState(config.n.start);
  const [m, setMRaw] = useState(config.m.start);

  const setSeat = (s: number) => setSeatRaw(clamp(s, config.seat.min, config.seat.max));
  const setN = (v: number) => setNRaw(clamp(v, config.n.min, config.n.max));
  const setM = (v: number) => setMRaw(clamp(v, config.m.min, config.m.max));
  const toggleCode = () => setUseCode((wasOn) => !wasOn);
  /** Switching sides carries the current rower (or seat) across, so both views talk about the same pair. */
  const switchTo = (next: PalSplitMode) => {
    match(next)
      .with("encode", () => {
        const p = rowerAt(seat);
        setNRaw(clamp(p.n, config.n.min, config.n.max));
        setMRaw(clamp(p.m, config.m.min, config.m.max));
      })
      .with("decode", () => setSeatRaw(clamp(seatOf({ n, m }), config.seat.min, config.seat.max)))
      .exhaustive();
    setMode(next);
  };

  return { mode, isCodeUsed, seat, n, m, setSeat, setN, setM, toggleCode, switchTo };
}
