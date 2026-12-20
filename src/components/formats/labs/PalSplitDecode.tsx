"use client";

import React from "react";
import { Minus, Plus } from "lucide-react";
import type { PalNames, PalSplitConfig } from "@/data/schema/pairing-alt-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { StepButton } from "./StepButton";
import { fill } from "./inv-math";
import { splitSteps } from "./pal-math";
import { PalHalvingChain } from "./PalHalvingChain";
import { LAB_LOOKS, LAB_STACKS, RANGE_TYPE } from "./lab-looks";
import { pal } from "./PairingAltLabs.styles";

interface PalSplitDecodeProps {
  readonly config: PalSplitConfig;
  readonly names: PalNames;
  readonly seat: number;
  readonly isCodeUsed: boolean;
  readonly onSeat: (seat: number) => void;
}

const PAL_SPLIT_DECODE = {
  seatRow: { className: "flex justify-center" },
  goldStep: { className: pal.step({ tone: "gold" }) },
  resultStep: { className: pal.step({ tone: "result" }) },
  plainStep: { className: pal.step({ tone: "plain" }) },
} as const;

interface SeatPickerProps {
  readonly isCodeUsed: boolean;
  readonly code: number;
  readonly seat: number;
  readonly config: PalSplitConfig;
  readonly onSeat: (seat: number) => void;
}

/** Choose the seat to take apart. */
function SeatPicker({ isCodeUsed, code, seat, config, onSeat }: SeatPickerProps) {
  const shown = isCodeUsed ? code : seat;
  const offset = isCodeUsed ? 1 : 0;
  const label = isCodeUsed ? config.codeInputLabel : config.seatInputLabel;
  const previousSeat = () => onSeat(seat - 1);
  const changeSeat = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => onSeat(Number(target.value) + offset);
  const nextSeat = () => onSeat(seat + 1);
  const codeSeatLine = isCodeUsed ? <RichLine className={pal.note()} text={fill(config.codeSeatLine, { code, seat })} /> : null;
  return (
    <LabelledRow className={LAB_STACKS.regular} label={label} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <div className={pal.sliderRow()}>
        <StepButton icon={Minus} label={config.stepBackLabel} onClick={previousSeat} />
        <input
          type={RANGE_TYPE}
          min={config.seat.min - offset}
          max={config.seat.max - offset}
          value={shown}
          onChange={changeSeat}
          className={pal.slider()}
          aria-label={label}
        />
        <StepButton icon={Plus} label={config.stepForwardLabel} onClick={nextSeat} />
      </div>
      <div {...PAL_SPLIT_DECODE.seatRow}>
        <span className={pal.value()}>{shown}</span>
      </div>
      {codeSeatLine}
    </LabelledRow>
  );
}

/** Seat (or code + 1) → rower: halve until odd; the number of halvings is the clan n, the odd end is 2m + 1. */
export function PalSplitDecode({ config, names, seat, isCodeUsed, onSeat }: PalSplitDecodeProps) {
  const { chain, odd, n, m, pow, code } = splitSteps(seat);

  const splitText = n === 0 ? fill(config.oddStep, { seat }) : fill(config.splitStep, { seat, chain: chain.join(" → "), n, odd });
  return (
    <>
      <SeatPicker isCodeUsed={isCodeUsed} code={code} seat={seat} config={config} onSeat={onSeat} />

      <PalHalvingChain chain={chain} chainLabel={config.chainLabel} tallyLabel={config.tallyLabel} />

      <div className={pal.steps()}>
        <div {...PAL_SPLIT_DECODE.goldStep}>
          <RichMathText text={splitText} />
        </div>
        <div {...PAL_SPLIT_DECODE.resultStep}>
          <RichMathText text={fill(config.readStep, { n, odd, m, pair: fill(names.pairTemplate, { n, m }) })} />
        </div>
        <div {...PAL_SPLIT_DECODE.plainStep}>
          <RichMathText text={fill(config.backStep, { n, m, pow, odd, seat, code })} />
        </div>
      </div>
    </>
  );
}
