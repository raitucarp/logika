"use client";

import React from "react";
import { PiMinusBold, PiPlusBold } from "react-icons/pi";
import type {
  PairingAlternativeNames,
  PairingAlternativeRange,
  PairingAlternativeSplitConfiguration,
} from "@/data/schema/pairing-alt-lab";
import { RichMathText } from "@/components/RichMathText";
import { StepButton } from "./StepButton";
import { fill } from "./inverse-math-text";
import { halvings, seatOf } from "./pairing-alternative-math";
import { PairingAlternativeClanMark } from "./PairingAlternativeClanMark";
import { PairingAlternativeHalvingChain } from "./PairingAlternativeHalvingChain";
import { lab } from "./lab.styles";
import { pairingAlternative } from "./PairingAltLabs.styles";

interface StepperProps {
  readonly label: string;
  readonly range: PairingAlternativeRange;
  readonly value: number;
  readonly onChange: (nextValue: number) => void;
  readonly back: string;
  readonly forward: string;
  readonly mark?: React.ReactNode;
}

function Stepper({ label, range, value, onChange, back, forward, mark }: StepperProps) {
  const decrease = () => onChange(value - 1);
  const increase = () => onChange(value + 1);
  return (
    <div className={pairingAlternative.stepper()}>
      <span className={lab.label()}>
        <RichMathText text={label} />
      </span>
      <StepButton icon={PiMinusBold} label={back} onClick={decrease} disabled={value <= range.min} />
      <span className={pairingAlternative.value()}>{value}</span>
      <StepButton icon={PiPlusBold} label={forward} onClick={increase} disabled={value >= range.max} />
      {mark}
    </div>
  );
}

interface PairingAlternativeSplitEncodeProps {
  readonly configuration: PairingAlternativeSplitConfiguration;
  readonly names: PairingAlternativeNames;
  readonly clanIndex: number;
  readonly rowerIndex: number;
  readonly onClan: (clanIndex: number) => void;
  readonly onRower: (rowerIndex: number) => void;
}

const PAIRING_ALTERNATIVE_SPLIT_ENCODE = {
  steppers: { className: "flex flex-wrap gap-4" },
  clanMark: { size: 16 },
  plainStep: { className: pairingAlternative.step({ tone: "plain" }) },
  resultStep: { className: pairingAlternative.step({ tone: "result" }) },
} as const;

/** Rower → seat: clan n gives the factor 2ⁿ, rower m the odd number 2m + 1; their product is the seat, minus one the code. */
export function PairingAlternativeSplitEncode({
  configuration,
  names,
  clanIndex,
  rowerIndex,
  onClan,
  onRower,
}: PairingAlternativeSplitEncodeProps) {
  const power = 2 ** clanIndex;
  const odd = 2 * rowerIndex + 1;
  const seat = seatOf({ first: clanIndex, second: rowerIndex });
  const navigation = { back: configuration.stepBackLabel, forward: configuration.stepForwardLabel };

  const seatTextText = fill(configuration.seatStep, {
    pow: power,
    odd,
    seat,
    code: seat - 1,
    pair: fill(names.pairTemplate, { n: clanIndex, m: rowerIndex }),
  });
  return (
    <>
      <div {...PAIRING_ALTERNATIVE_SPLIT_ENCODE.steppers}>
        <Stepper
          label={configuration.clanLabel}
          range={configuration.clan}
          value={clanIndex}
          onChange={onClan}
          {...navigation}
          mark={<PairingAlternativeClanMark clanIndex={clanIndex} {...PAIRING_ALTERNATIVE_SPLIT_ENCODE.clanMark} />}
        />
        <Stepper
          label={configuration.rowerLabel}
          range={configuration.rower}
          value={rowerIndex}
          onChange={onRower}
          {...navigation}
        />
      </div>
      <div className={pairingAlternative.steps()}>
        <div {...PAIRING_ALTERNATIVE_SPLIT_ENCODE.plainStep}>
          <RichMathText text={fill(configuration.powerStep, { n: clanIndex, pow: power })} />
        </div>
        <div {...PAIRING_ALTERNATIVE_SPLIT_ENCODE.plainStep}>
          <RichMathText text={fill(configuration.oddFactorStep, { m: rowerIndex, odd })} />
        </div>
        <div {...PAIRING_ALTERNATIVE_SPLIT_ENCODE.resultStep}>
          <RichMathText text={seatTextText} />
        </div>
      </div>
      <PairingAlternativeHalvingChain
        chain={halvings(seat)}
        chainLabel={configuration.chainLabel}
        tallyLabel={configuration.tallyLabel}
      />
    </>
  );
}
