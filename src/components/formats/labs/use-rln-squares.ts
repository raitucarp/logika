"use client";

import { useMemo, useState } from "react";
import { clamp, findIndex } from "lodash-es";
import type { RlnSquaresConfig } from "@/data/schema/real-line-lab";
import { canDescend, descend, descent, squares } from "./rln-math";

interface Pair {
  readonly m: number;
  readonly n: number;
}

/** State of Lab 1: the chosen floor and panels, where the descent started, and the pair now on the board. */
export function useRlnSquares(config: RlnSquaresConfig) {
  const first = config.presets[0] ?? { m: 7, n: 5 };
  const [start, setStart] = useState<Pair>({ m: first.m, n: first.n });
  const [now, setNow] = useState<Pair>({ m: first.m, n: first.n });
  const trail = useMemo(() => descent(start.m, start.n), [start]);
  const at = findIndex(trail, ({ m, n }) => m === now.m && n === now.n);

  const choose = (m: number, n: number) => {
    const mm = clamp(Math.round(m), config.mRange.min, config.mRange.max);
    const pair = { m: mm, n: clamp(Math.round(n), 1, mm) };
    setStart(pair);
    setNow(pair);
  };

  return {
    start,
    now,
    picture: squares(now.m, now.n),
    trail,
    at,
    canStep: canDescend(now.m, now.n),
    setM: (m: number) => choose(m, now.n),
    setN: (n: number) => choose(now.m, n),
    choose,
    step: () => setNow((p) => (canDescend(p.m, p.n) ? descend(p.m, p.n) : p)),
    reset: () => setNow(start),
  };
}
