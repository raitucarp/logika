"use client";

import React from "react";
import { Minus, Plus, Repeat, Shuffle } from "lucide-react";
import { map, take } from "lodash-es";
import type { FldProofConfig } from "@/data/schema/ordered-fields-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { proofSlots } from "./fld-proof";
import type { FldProofState } from "./use-fld-proof";
import { lab } from "./lab.styles";
import { fld } from "./OrderedFieldsLabs.styles";

/** A − value + stepper for one natural number of a representative. */
function Stepper({ value, max, onSet, less, more }: { readonly value: number; readonly max: number; readonly onSet: (v: number) => void; readonly less: string; readonly more: string }) {
  const decrease = () => onSet(value - 1);
  const increase = () => onSet(value + 1);
  return (
    <span className={fld.stepper()}>
      <button type="button" aria-label={less} disabled={value <= 0} onClick={decrease} className={fld.stepBtn()}><Minus className="mx-auto h-3.5 w-3.5" /></button>
      <span className={fld.stepVal()}>{value}</span>
      <button type="button" aria-label={more} disabled={value >= max} onClick={increase} className={fld.stepBtn()}><Plus className="mx-auto h-3.5 w-3.5" /></button>
    </span>
  );
}

/**
 * The source's three proofs for ℤ, each line in letters beside the same line with the chosen representatives
 * i = [a₁, b₁], j = [a₂, b₂], k = [a₃, b₃] filled in and recomputed; swapping every representative for another of
 * its class changes the numbers on every line, never the class the proof ends in.
 */
export function FldProofZ({ config, state }: { readonly config: FldProofConfig; readonly state: FldProofState }) {
  const proof = state.proof;
  const slots = proofSlots(state.slips);
  const used = take(state.slips, proof?.slips ?? 3);

  const proofButtons = map(config.proofs, ({ id, label }) => {
    const chooseThisProof = () => state.chooseProof(id);
    return (
      <button key={id} type="button" aria-pressed={id === proof?.id} onClick={chooseThisProof} className={lab.toggle({ active: id === proof?.id, outlined: true })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const proofIntro = proof ? <p className={fld.note()}><RichMathText text={proof.intro} /></p> : null;
  const slipBoxes = map(used, ({ a, b }, i) => {
    const setFirst = (v: number) => state.setRep(i, "a", v);
    const setSecond = (v: number) => state.setRep(i, "b", v);
    return (
      <div key={i} className={fld.slipBox()}>
        <span className="text-sm font-semibold text-ink">
          <RichMathText text={config.slipNames[i] ?? ""} /> <RichMathText text={`$${fill(config.slip, { a, b })}$`} />
        </span>
        <div className={fld.row()}>
          <Stepper value={a} max={state.maxRep} onSet={setFirst} less={config.lessLabel} more={config.moreLabel} />
          <Stepper value={b} max={state.maxRep} onSet={setSecond} less={config.lessLabel} more={config.moreLabel} />
        </div>
      </div>
    );
  });
  const shiftNote = state.shifts > 0 ? <p className={fld.step({ tone: "gold" })}><RichMathText text={fill(config.shiftNote, slots)} /></p> : null;
  const proofRows = map(proof?.lines ?? [], ({ sym, num }, i) => (
    <div key={i} className={fld.proofRow()}>
      <span className={fld.proofSym()}><RichMathText text={fill(sym, slots)} /></span>
      <span className={fld.proofNum()}><RichMathText text={fill(num, slots)} /></span>
    </div>
  ));
  const doneLine = proof ? <p className={fld.step({ tone: "ok" })}><RichMathText text={fill(proof.doneLine, slots)} /></p> : null;
  return (
    <div className="space-y-4">
      <div className={fld.row()}>
        {proofButtons}
      </div>
      {proofIntro}

      <span className={fld.label()}>{config.repsLabel}</span>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {slipBoxes}
      </div>
      <div className={fld.row()}>
        <button type="button" onClick={state.shuffle} className={lab.toggle({ outlined: true })}><Shuffle className="mr-1 inline h-3.5 w-3.5" />{config.shuffleLabel}</button>
        <button type="button" onClick={state.shift} className={lab.toggle({ outlined: true })}><Repeat className="mr-1 inline h-3.5 w-3.5" />{config.shiftLabel}</button>
      </div>
      {shiftNote}

      <div className="space-y-1.5">
        {proofRows}
      </div>
      {doneLine}
    </div>
  );
}
