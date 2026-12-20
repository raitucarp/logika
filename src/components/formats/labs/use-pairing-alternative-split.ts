"use client";

import { useState } from "react";
import { clamp } from "lodash-es";
import { match } from "ts-pattern";
import type { PairingAlternativeSplitConfiguration } from "@/data/schema/pairing-alt-lab";
import { rowerAt, seatOf } from "./pairing-alternative-math";

export type PairingAlternativeSplitMode = "decode" | "encode";

const toggleUseCode = (wasOn: boolean) => !wasOn;

/** Splitting bench state: a seat (or code) to read back, or a rower ⟨n, m⟩ to seat. */
export function usePairingAlternativeSplit(configuration: PairingAlternativeSplitConfiguration) {
  const [mode, setMode] = useState<PairingAlternativeSplitMode>("decode");
  const [isCodeUsed, setUseCode] = useState(false);
  const [seat, setSeatRaw] = useState(configuration.seat.start);
  const [clanNumber, setClanNumberRaw] = useState(configuration.clan.start);
  const [memberNumber, setMemberNumberRaw] = useState(configuration.rower.start);

  const setSeat = (nextSeat: number) => setSeatRaw(clamp(nextSeat, configuration.seat.min, configuration.seat.max));
  const setClanNumber = (nextClanNumber: number) =>
    setClanNumberRaw(clamp(nextClanNumber, configuration.clan.min, configuration.clan.max));
  const setMemberNumber = (nextMemberNumber: number) =>
    setMemberNumberRaw(clamp(nextMemberNumber, configuration.rower.min, configuration.rower.max));
  const toggleCode = () => setUseCode(toggleUseCode);
  /** Switching sides carries the current rower (or seat) across, so both views talk about the same pair. */
  const switchTo = (next: PairingAlternativeSplitMode) => {
    const whenEncode = () => {
      const rower = rowerAt(seat);
      setClanNumberRaw(clamp(rower.first, configuration.clan.min, configuration.clan.max));
      setMemberNumberRaw(clamp(rower.second, configuration.rower.min, configuration.rower.max));
    };
    const whenDecode = () =>
      setSeatRaw(
        clamp(seatOf({ first: clanNumber, second: memberNumber }), configuration.seat.min, configuration.seat.max)
      );
    match(next).with("encode", whenEncode).with("decode", whenDecode).exhaustive();
    setMode(next);
  };

  return {
    mode,
    isCodeUsed,
    seat,
    clanNumber,
    memberNumber,
    setSeat,
    setClanNumber,
    setMemberNumber,
    toggleCode,
    switchTo,
  };
}
