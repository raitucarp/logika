"use client";

import React from "react";
import { PiMinusBold, PiPlusBold } from "react-icons/pi";
import type { PairingAlternativeNames, PairingAlternativeSplitConfiguration } from "@/data/schema/pairing-alt-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { StepButton } from "./StepButton";
import { fill } from "./inverse-math-text";
import { splitSteps } from "./pairing-alternative-math";
import { PairingAlternativeHalvingChain } from "./PairingAlternativeHalvingChain";
import { LAB_LOOKS, LAB_STACKS, RANGE_TYPE } from "./lab-looks";
import { pairingAlternative } from "./PairingAltLabs.styles";

interface PairingAlternativeSplitDecodeProps {
  readonly configuration: PairingAlternativeSplitConfiguration;
  readonly names: PairingAlternativeNames;
  readonly seat: number;
  readonly isCodeUsed: boolean;
  readonly onSeat: (seat: number) => void;
}

const PAIRING_ALTERNATIVE_SPLIT_DECODE = {
  seatRow: { className: "flex justify-center" },
  goldStep: { className: pairingAlternative.step({ tone: "gold" }) },
  resultStep: { className: pairingAlternative.step({ tone: "result" }) },
  plainStep: { className: pairingAlternative.step({ tone: "plain" }) },
} as const;

interface SeatPickerProps {
  readonly isCodeUsed: boolean;
  readonly code: number;
  readonly seat: number;
  readonly configuration: PairingAlternativeSplitConfiguration;
  readonly onSeat: (seat: number) => void;
}

/** Choose the seat to take apart. */
function SeatPicker({ isCodeUsed, code, seat, configuration, onSeat }: SeatPickerProps) {
  const shown = isCodeUsed ? code : seat;
  const offset = isCodeUsed ? 1 : 0;
  const label = isCodeUsed ? configuration.codeInputLabel : configuration.seatInputLabel;
  const previousSeat = () => onSeat(seat - 1);
  const changeSeat = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) =>
    onSeat(Number(target.value) + offset);
  const nextSeat = () => onSeat(seat + 1);
  const codeSeatLine = isCodeUsed ? (
    <RichLine className={pairingAlternative.note()} text={fill(configuration.codeSeatLine, { code, seat })} />
  ) : null;
  return (
    <LabelledRow className={LAB_STACKS.regular} label={label} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <div className={pairingAlternative.sliderRow()}>
        <StepButton icon={PiMinusBold} label={configuration.stepBackLabel} onClick={previousSeat} />
        <input
          type={RANGE_TYPE}
          min={configuration.seat.min - offset}
          max={configuration.seat.max - offset}
          value={shown}
          onChange={changeSeat}
          className={pairingAlternative.slider()}
          aria-label={label}
        />
        <StepButton icon={PiPlusBold} label={configuration.stepForwardLabel} onClick={nextSeat} />
      </div>
      <div {...PAIRING_ALTERNATIVE_SPLIT_DECODE.seatRow}>
        <span className={pairingAlternative.value()}>{shown}</span>
      </div>
      {codeSeatLine}
    </LabelledRow>
  );
}

/** Seat (or code + 1) → rower: halve until odd; the number of halvings is the clan n, the odd end is 2m + 1. */
export function PairingAlternativeSplitDecode({
  configuration,
  names,
  seat,
  isCodeUsed,
  onSeat,
}: PairingAlternativeSplitDecodeProps) {
  const { chain, odd, first, second, power, code } = splitSteps(seat);

  const splitText =
    first === 0
      ? fill(configuration.oddStep, { seat })
      : fill(configuration.splitStep, { seat, chain: chain.join(" → "), n: first, odd });
  return (
    <>
      <SeatPicker isCodeUsed={isCodeUsed} code={code} seat={seat} configuration={configuration} onSeat={onSeat} />

      <PairingAlternativeHalvingChain
        chain={chain}
        chainLabel={configuration.chainLabel}
        tallyLabel={configuration.tallyLabel}
      />

      <div className={pairingAlternative.steps()}>
        <div {...PAIRING_ALTERNATIVE_SPLIT_DECODE.goldStep}>
          <RichMathText text={splitText} />
        </div>
        <div {...PAIRING_ALTERNATIVE_SPLIT_DECODE.resultStep}>
          <RichMathText
            text={fill(configuration.readStep, {
              n: first,
              odd,
              m: second,
              pair: fill(names.pairTemplate, { n: first, m: second }),
            })}
          />
        </div>
        <div {...PAIRING_ALTERNATIVE_SPLIT_DECODE.plainStep}>
          <RichMathText text={fill(configuration.backStep, { n: first, m: second, pow: power, odd, seat, code })} />
        </div>
      </div>
    </>
  );
}
