"use client";

import { useMemo, useState } from "react";
import { find, last, map } from "lodash-es";
import type { FldProofConfig, FldProofId } from "@/data/schema/ordered-fields-lab";
import { randomSlips, shifted, type FldSlip } from "./fld-proof";
import { big, ladder } from "./fld-sqrt";
import { SLIPS } from "@/components/assembly3d/sculpt-sandeq-example";

export type FldProofTab = "z" | "sqrt";

/** The most rungs the √2 ladder climbs (the numbers grow about six-fold per rung). */
export const MAX_RUNGS = 8;
const MAX_REP = 9;

interface ProofState {
  readonly tab: FldProofTab;
  readonly proofId: FldProofId;
  readonly slips: FldSlip[];
  /** How many times the representatives were swapped for others of the same classes. */
  readonly shifts: number;
  readonly startId: string;
  readonly rungs: number;
}

/** Lab 2's state: the tab, the proof and its representatives, the √2 start and how far the ladder has climbed. */
export function useFldProof(config: FldProofConfig) {
  const [state, setState] = useState<ProofState>({
    tab: "z",
    proofId: config.proofs[0]?.id ?? "assocAdd",
    slips: SLIPS,
    shifts: 0,
    startId: config.sqrt.starts[0]?.id ?? "",
    rungs: 1,
  });
  const proof = find(config.proofs, { id: state.proofId }) ?? config.proofs[0];
  const start = find(config.sqrt.starts, { id: state.startId }) ?? config.sqrt.starts[0];
  const p0 = useMemo(() => big(BigInt(start?.n ?? 1), BigInt(start?.d ?? 1)), [start]);
  const steps = useMemo(() => ladder(p0, state.rungs), [p0, state.rungs]);
  const p = last(steps) ?? p0;

  const setTab = (tab: FldProofTab) => setState((s) => ({ ...s, tab }));
  const chooseProof = (proofId: FldProofId) => setState((s) => ({ ...s, proofId }));
  /** Sets one natural number of one representative, kept within 0 … 9. */
  const setRep = (slip: number, side: "a" | "b", value: number) =>
    setState((s) => ({
      ...s,
      shifts: 0,
      slips: map(s.slips, (x, i) => (i === slip ? { ...x, [side]: Math.max(0, Math.min(MAX_REP, value)) } : x)),
    }));
  const shuffle = () => setState((s) => ({ ...s, slips: randomSlips(), shifts: 0 }));
  /** Swaps every representative for the next one of its class, ⟨a + 1, b + 1⟩ (back to the simplest past 9). */
  const shift = () =>
    setState((s) => ({
      ...s,
      shifts: s.shifts + 1,
      slips: map(s.slips, (x) => (Math.max(x.a, x.b) >= MAX_REP ? { a: x.a - Math.min(x.a, x.b), b: x.b - Math.min(x.a, x.b) } : shifted(x))),
    }));
  const chooseStart = (startId: string) => setState((s) => ({ ...s, startId, rungs: 1 }));
  const climb = () => setState((s) => ({ ...s, rungs: Math.min(MAX_RUNGS, s.rungs + 1) }));
  const reset = () => setState((s) => ({ ...s, rungs: 1 }));

  return {
    tab: state.tab,
    slips: state.slips,
    shifts: state.shifts,
    rungCount: state.rungs,
    proof,
    start,
    p,
    steps,
    maxRep: MAX_REP,
    setTab, chooseProof, setRep, shuffle, shift, chooseStart, climb, reset,
  };
}

export type FldProofState = ReturnType<typeof useFldProof>;
