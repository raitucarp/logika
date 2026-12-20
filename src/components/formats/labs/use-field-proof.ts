"use client";

import { useMemo, useState } from "react";
import { find, last, map } from "lodash-es";
import type { FieldProofConfiguration, FieldProofId } from "@/data/schema/ordered-fields-lab";
import { randomSlips, shifted, type FieldSlip } from "./field-proof";
import { big, ladder } from "./field-square-root";
import { SLIPS } from "@/components/assembly3d/sculpt-sandeq-example";

export type FieldProofTab = "z" | "sqrt";

/** The most rungs the √2 ladder climbs (the numbers grow about six-fold per rung). */
export const MAX_RUNGS = 8;
const MAX_REPRESENTATIVE = 9;

interface ProofState {
  readonly tab: FieldProofTab;
  readonly proofId: FieldProofId;
  readonly slips: FieldSlip[];
  /** How many times the representatives were swapped for others of the same classes. */
  readonly shifts: number;
  readonly startId: string;
  readonly rungs: number;
}

const updateSlipsAndShifts = (previous: ProofState) => ({ ...previous, slips: randomSlips(), shifts: 0 });
const shiftRepresentatives = (previous: ProofState) => {
  const shiftSlip = (x: FieldSlip) =>
    Math.max(x.minuend, x.subtrahend) >= MAX_REPRESENTATIVE
      ? {
          minuend: x.minuend - Math.min(x.minuend, x.subtrahend),
          subtrahend: x.subtrahend - Math.min(x.minuend, x.subtrahend),
        }
      : shifted(x);
  return {
    ...previous,
    shifts: previous.shifts + 1,
    slips: map(previous.slips, shiftSlip),
  };
};
const climbOneRung = (previous: ProofState) => ({ ...previous, rungs: Math.min(MAX_RUNGS, previous.rungs + 1) });
const returnToFirstRung = (previous: ProofState) => ({ ...previous, rungs: 1 });

type Side = keyof FieldSlip;

/** Lab 2's state: the tab, the proof and its representatives, the √2 start and how far the ladder has climbed. */
export function useFieldProof(configuration: FieldProofConfiguration) {
  const [state, setState] = useState<ProofState>({
    tab: "z",
    proofId: configuration.proofs[0]?.id ?? "assocAdd",
    slips: SLIPS,
    shifts: 0,
    startId: configuration.squareRoot.starts[0]?.id ?? "",
    rungs: 1,
  });
  const proof = find(configuration.proofs, { id: state.proofId }) ?? configuration.proofs[0];
  const start = find(configuration.squareRoot.starts, { id: state.startId }) ?? configuration.squareRoot.starts[0];
  const startRoot = useMemo(() => big(BigInt(start?.numerator ?? 1), BigInt(start?.denominator ?? 1)), [start]);
  const steps = useMemo(() => ladder(startRoot, state.rungs), [startRoot, state.rungs]);
  const currentRoot = last(steps) ?? startRoot;

  const setTab = (tab: FieldProofTab) => {
    const updateTab = (previous: ProofState) => ({ ...previous, tab });
    return setState(updateTab);
  };
  const chooseProof = (proofId: FieldProofId) => {
    const updateProofId = (previous: ProofState) => ({ ...previous, proofId });
    return setState(updateProofId);
  };
  /** Sets one natural number of one representative, kept within 0 … 9. */
  const setRepresentative = (slip: number, side: Side, value: number) => {
    const changeRepresentative = (previous: ProofState) => {
      const changeChosenSlip = (x: FieldSlip, index: number) =>
        index === slip ? { ...x, [side]: Math.max(0, Math.min(MAX_REPRESENTATIVE, value)) } : x;
      return {
        ...previous,
        shifts: 0,
        slips: map(previous.slips, changeChosenSlip),
      };
    };
    return setState(changeRepresentative);
  };
  const shuffle = () => setState(updateSlipsAndShifts);
  /** Swaps every representative for the next one of its class, ⟨a + 1, b + 1⟩ (back to the simplest past 9). */
  const shift = () => setState(shiftRepresentatives);
  const chooseStart = (startId: string) => {
    const updateStartIdAndRungs = (previous: ProofState) => ({ ...previous, startId, rungs: 1 });
    return setState(updateStartIdAndRungs);
  };
  const climb = () => setState(climbOneRung);
  const reset = () => setState(returnToFirstRung);

  return {
    tab: state.tab,
    slips: state.slips,
    shifts: state.shifts,
    rungCount: state.rungs,
    proof,
    start,
    currentRoot,
    steps,
    maxRepresentative: MAX_REPRESENTATIVE,
    setTab,
    chooseProof,
    setRepresentative,
    shuffle,
    shift,
    chooseStart,
    climb,
    reset,
  };
}

export type FieldProofState = ReturnType<typeof useFieldProof>;
