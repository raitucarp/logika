"use client";

import { useState } from "react";
import { clamp, find } from "lodash-es";
import type { ArfRival, ArfTwinConfig, ArfTwinOp } from "@/data/schema/arith-reflections-lab";
import { repOf, runBon, runMirror, tau } from "./arf-twin-math";

export type ArfTwinTab = "twin" | "odd";

interface TwinState {
  readonly tab: ArfTwinTab;
  readonly rival: ArfRival;
  readonly op: ArfTwinOp;
  readonly x: number;
  readonly y: number;
  /** How far along its class each of Ulu's representatives was moved (0 … 3). */
  readonly shift: number;
  readonly m: number;
  readonly n: number;
}

const SHIFTS = 4;

/** The twin workbench: one calculation done by Ulu and a rival, and the oddity tab's natural numbers m and n. */
export function useArfTwin(config: ArfTwinConfig) {
  const [s, setS] = useState<TwinState>({ tab: "twin", rival: "ilir", op: "add", x: -1, y: 2, shift: 0, m: 0, n: 2 });
  const xRep = repOf(s.x, s.shift);
  const yRep = repOf(s.y, (s.shift * 2) % SHIFTS);
  const set = (patch: Partial<TwinState>) => setS((p) => ({ ...p, ...patch }));
  return {
    ...s,
    xRep,
    yRep,
    tx: tau(xRep),
    ty: tau(yRep),
    mirror: runMirror(s.op, xRep, yRep),
    bon: runBon(s.op, xRep, yRep),
    opWords: find(config.ops, { id: s.op }) ?? config.ops[0],
    rivalWords: find(config.rivals, { id: s.rival }) ?? config.rivals[0],
    setTab: (tab: ArfTwinTab) => set({ tab }),
    setRival: (rival: ArfRival) => set({ rival }),
    setOp: (op: ArfTwinOp) => set({ op }),
    setX: (v: number) => set({ x: clamp(v, -config.max, config.max) }),
    setY: (v: number) => set({ y: clamp(v, -config.max, config.max) }),
    nextShift: () => setS((p) => ({ ...p, shift: (p.shift + 1) % SHIFTS })),
    setM: (v: number) => set({ m: clamp(v, 0, config.max) }),
    setN: (v: number) => set({ n: clamp(v, 0, config.max) }),
  };
}

export type ArfTwinState = ReturnType<typeof useArfTwin>;
