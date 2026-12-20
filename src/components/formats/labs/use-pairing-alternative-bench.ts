"use client";

import { useMemo, useState } from "react";
import { clamp, filter, keyBy } from "lodash-es";
import type { PairingAlternativeBenchConfiguration } from "@/data/schema/pairing-alt-lab";
import { clanEnd, fillPlan } from "./pairing-alternative-math";
import type { PairingAlternativePlacement } from "./pairing-alternative-math";

const toggleCodeMode = (wasOn: boolean) => !wasOn;

/** Seating bench state: how many rowers have sat down, and whether the array shows seats or codes. */
export function usePairingAlternativeBench(configuration: PairingAlternativeBenchConfiguration) {
  const [count, setCountRaw] = useState(0);
  const [isCodeMode, setCodeMode] = useState(false);
  const plan = useMemo(() => fillPlan(configuration.seats), [configuration.seats]);
  const bySeat = useMemo(() => keyBy(plan, "seat"), [plan]);
  const total = plan.length;

  const last = count > 0 ? plan[count - 1] : null;
  /** The clan being seated now (the clan of the next rower), or null once every seat is full. */
  const clan = count < total ? plan[count].first : null;
  const isFirstOfClanAndOrderAboveCount = ({ first, order }: PairingAlternativePlacement) =>
    first === clan && order >= count;
  const upcoming = clan === null ? [] : filter(plan, isFirstOfClanAndOrderAboveCount);

  const setCount = (nextCount: number) => setCountRaw(clamp(nextCount, 0, total));
  const nextClan = () => {
    const updateCountRaw = (current: number) => (current >= total ? total : clanEnd(plan, current));
    return setCountRaw(updateCountRaw);
  };
  const toggleCode = () => setCodeMode(toggleCodeMode);

  return { plan, bySeat, total, count, last, clan, upcoming, isCodeMode, setCount, nextClan, toggleCode };
}
