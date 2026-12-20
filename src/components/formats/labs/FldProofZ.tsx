"use client";

import React from "react";
import { Minus, Plus, Repeat, Shuffle } from "lucide-react";
import { map, take } from "lodash-es";
import type { FldProofConfig } from "@/data/schema/ordered-fields-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { proofSlots } from "./fld-proof";
import type { FldProofState } from "./use-fld-proof";
import { LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { fld } from "./OrderedFieldsLabs.styles";

const STEPPER_STEP_ICON = { className: "mx-auto h-3.5 w-3.5" } as const;

/** A − value + stepper for one natural number of a representative. */
function Stepper({
  value,
  max,
  onSet,
  less,
  more,
}: {
  readonly value: number;
  readonly max: number;
  readonly onSet: (v: number) => void;
  readonly less: string;
  readonly more: string;
}) {
  const decrease = () => onSet(value - 1);
  const increase = () => onSet(value + 1);
  const isAtZero = value <= 0;
  return (
    <span className={fld.stepper()}>
      <button type={BUTTON_TYPE} aria-label={less} disabled={isAtZero} onClick={decrease} className={fld.stepBtn()}>
        <Minus {...STEPPER_STEP_ICON} />
      </button>
      <span className={fld.stepVal()}>{value}</span>
      <button type={BUTTON_TYPE} aria-label={more} disabled={value >= max} onClick={increase} className={fld.stepBtn()}>
        <Plus {...STEPPER_STEP_ICON} />
      </button>
    </span>
  );
}

const FLD_PROOF_Z = {
  slipTitle: { className: "text-sm font-semibold text-ink" },
  goldStep: { className: fld.step({ tone: "gold" }) },
  okStep: { className: fld.step({ tone: "ok" }) },
  slipGrid: { className: "grid grid-cols-1 gap-2 sm:grid-cols-3" },
} as const;

interface ProofRowProps {
  readonly sym: string;
  readonly slots: ReturnType<typeof proofSlots>;
  readonly num: string;
}

/** One line of the proof and the law it uses. */
function ProofRow({ sym, slots, num }: ProofRowProps) {
  return (
    <div className={fld.proofRow()}>
      <span className={fld.proofSym()}>
        <RichMathText text={fill(sym, slots)} />
      </span>
      <span className={fld.proofNum()}>
        <RichMathText text={fill(num, slots)} />
      </span>
    </div>
  );
}

interface SlipBoxProps {
  readonly state: FldProofState;
  readonly i: number;
  readonly config: FldProofConfig;
  readonly a: number;
  readonly b: number;
}

/** One of the laws on the slips, lit when the step uses it. */
function SlipBox({ state, i, config, a, b }: SlipBoxProps) {
  const setFirst = (v: number) => state.setRep(i, "a", v);
  const setSecond = (v: number) => state.setRep(i, "b", v);
  const slipNameText = config.slipNames[i] ?? "";
  const slipText = `$${fill(config.slip, { a, b })}$`;
  return (
    <div className={fld.slipBox()}>
      <span {...FLD_PROOF_Z.slipTitle}>
        <RichMathText text={slipNameText} /> <RichMathText text={slipText} />
      </span>
      <div className={fld.row()}>
        <Stepper value={a} max={state.maxRep} onSet={setFirst} less={config.lessLabel} more={config.moreLabel} />
        <Stepper value={b} max={state.maxRep} onSet={setSecond} less={config.lessLabel} more={config.moreLabel} />
      </div>
    </div>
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
    const proofButtonClassName = lab.toggle({ active: id === proof?.id, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} aria-pressed={id === proof?.id} onClick={chooseThisProof} className={proofButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  });
  const proofIntro = proof ? <RichLine className={fld.note()} text={proof.intro} /> : null;
  const slipBoxes = map(used, ({ a, b }, i) => <SlipBox key={i} state={state} i={i} config={config} a={a} b={b} />);
  const shiftNote = state.shifts > 0 ? <RichLine className={FLD_PROOF_Z.goldStep.className} text={fill(config.shiftNote, slots)} /> : null;
  const proofRows = map(proof?.lines ?? [], ({ sym, num }, i) => <ProofRow key={i} sym={sym} slots={slots} num={num} />);
  const doneLine = proof ? <RichLine className={FLD_PROOF_Z.okStep.className} text={fill(proof.doneLine, slots)} /> : null;
  return (
    <div className={LAB_STACKS.widest}>
      <div className={fld.row()}>{proofButtons}</div>
      {proofIntro}

      <span className={fld.label()}>{config.repsLabel}</span>
      <div {...FLD_PROOF_Z.slipGrid}>{slipBoxes}</div>
      <div className={fld.row()}>
        <LabAction icon={Shuffle} label={config.shuffleLabel} onClick={state.shuffle} />
        <LabAction icon={Repeat} label={config.shiftLabel} onClick={state.shift} />
      </div>
      {shiftNote}

      <div className={LAB_STACKS.close}>{proofRows}</div>
      {doneLine}
    </div>
  );
}
