"use client";

import { PiRepeatBold, PiShuffleBold } from "react-icons/pi";
import { map, take } from "lodash-es";
import type { FieldProofConfiguration } from "@/data/schema/ordered-fields-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { proofSlots } from "./field-proof";
import type { FieldProofState } from "./use-field-proof";
import { LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { field } from "./OrderedFieldsLabs.styles";
import type { FieldProofLine, FieldProofWords } from "@/data/schema/ordered-fields-lab-proof";
import type { FieldSlip } from "./field-proof";
import { FIELD_PROOF_Z, SlipBox } from "./field-proof-z-parts";

interface ProofRowProps {
  readonly symbolic: string;
  readonly slots: ReturnType<typeof proofSlots>;
  readonly numeric: string;
}

/** One line of the proof and the law it uses. */
function ProofRow({ symbolic, slots, numeric }: ProofRowProps) {
  return (
    <div className={field.proofRow()}>
      <span className={field.proofSymbol()}>
        <RichMathText text={fill(symbolic, slots)} />
      </span>
      <span className={field.proofNumber()}>
        <RichMathText text={fill(numeric, slots)} />
      </span>
    </div>
  );
}

interface FieldProofZProps {
  readonly configuration: FieldProofConfiguration;
  readonly state: FieldProofState;
}

/**
 * The source's three proofs for ℤ, each line in letters beside the same line with the chosen representatives
 * i = [a₁, b₁], j = [a₂, b₂], k = [a₃, b₃] filled in and recomputed; swapping every representative for another of
 * its class changes the numbers on every line, never the class the proof ends in.
 */
export function FieldProofZ({ configuration, state }: FieldProofZProps) {
  const proof = state.proof;
  const slots = proofSlots(state.slips);
  const used = take(state.slips, proof?.slips ?? 3);
  const renderProofButton = ({ id, label }: FieldProofWords) => {
    const chooseThisProof = () => state.chooseProof(id);
    const proofButtonClassName = lab.toggle({ active: id === proof?.id, outlined: true });
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        aria-pressed={id === proof?.id}
        onClick={chooseThisProof}
        className={proofButtonClassName}
      >
        <RichMathText text={label} />
      </button>
    );
  };

  const proofButtons = map(configuration.proofs, renderProofButton);
  const proofIntro = proof ? <RichLine className={field.note()} text={proof.intro} /> : null;
  const renderSlipBox = ({ minuend, subtrahend }: FieldSlip, index: number) => (
    <SlipBox
      key={index}
      state={state}
      slipIndex={index}
      configuration={configuration}
      first={minuend}
      second={subtrahend}
    />
  );
  const slipBoxes = map(used, renderSlipBox);
  const shiftNote =
    state.shifts > 0 ? (
      <RichLine className={FIELD_PROOF_Z.goldStep.className} text={fill(configuration.shiftNote, slots)} />
    ) : null;
  const renderProofRow = ({ symbolic, numeric }: FieldProofLine, index: number) => (
    <ProofRow key={index} symbolic={symbolic} slots={slots} numeric={numeric} />
  );
  const proofRows = map(proof?.lines ?? [], renderProofRow);
  const doneLine = proof ? (
    <RichLine className={FIELD_PROOF_Z.okStep.className} text={fill(proof.doneLine, slots)} />
  ) : null;
  return (
    <div className={LAB_STACKS.widest}>
      <div className={field.row()}>{proofButtons}</div>
      {proofIntro}

      <span className={field.label()}>{configuration.representativesLabel}</span>
      <div {...FIELD_PROOF_Z.slipGrid}>{slipBoxes}</div>
      <div className={field.row()}>
        <LabAction icon={PiShuffleBold} label={configuration.shuffleLabel} onClick={state.shuffle} />
        <LabAction icon={PiRepeatBold} label={configuration.shiftLabel} onClick={state.shift} />
      </div>
      {shiftNote}

      <div className={LAB_STACKS.close}>{proofRows}</div>
      {doneLine}
    </div>
  );
}
