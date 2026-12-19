"use client";

import { useMemo, useState } from "react";
import { clamp, filter, keyBy } from "lodash-es";
import type { PalBenchConfig } from "@/data/schema/pairing-alt-lab";
import { clanEnd, fillPlan } from "./pal-math";

/** Seating bench state: how many rowers have sat down, and whether the array shows seats or codes. */
export function usePalBench(config: PalBenchConfig) {
  const [count, setCountRaw] = useState(0);
  const [isCodeMode, setCodeMode] = useState(false);
  const plan = useMemo(() => fillPlan(config.seats), [config.seats]);
  const bySeat = useMemo(() => keyBy(plan, "seat"), [plan]);
  const total = plan.length;

  const last = count > 0 ? plan[count - 1] : null;
  /** The clan being seated now (the clan of the next rower), or null once every seat is full. */
  const clan = count < total ? plan[count].n : null;
  const upcoming = clan === null ? [] : filter(plan, ({ n, order }) => n === clan && order >= count);

  const setCount = (k: number) => setCountRaw(clamp(k, 0, total));
  const nextClan = () => setCountRaw((k) => (k >= total ? total : clanEnd(plan, k)));
  const toggleCode = () => setCodeMode((wasOn) => !wasOn);

  return { plan, bySeat, total, count, last, clan, upcoming, isCodeMode, setCount, nextClan, toggleCode };
}
