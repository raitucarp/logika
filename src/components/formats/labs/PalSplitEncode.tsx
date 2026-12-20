"use client";

import React from "react";
import { Minus, Plus } from "lucide-react";
import type { PalNames, PalRange, PalSplitConfig } from "@/data/schema/pairing-alt-lab";
import { RichMathText } from "@/components/RichMathText";
import { StepButton } from "./StepButton";
import { fill } from "./inv-math";
import { halvings, seatOf } from "./pal-math";
import { PalClanMark } from "./PalClanMark";
import { PalHalvingChain } from "./PalHalvingChain";
import { lab } from "./lab.styles";
import { pal } from "./PairingAltLabs.styles";

interface StepperProps {
  readonly label: string;
  readonly range: PalRange;
  readonly value: number;
  readonly onChange: (v: number) => void;
  readonly back: string;
  readonly forward: string;
  readonly mark?: React.ReactNode;
}

function Stepper({ label, range, value, onChange, back, forward, mark }: StepperProps) {
  const decrease = () => onChange(value - 1);
  const increase = () => onChange(value + 1);
  return (
    <div className={pal.stepper()}>
      <span className={lab.label()}>
        <RichMathText text={label} />
      </span>
      <StepButton icon={Minus} label={back} onClick={decrease} disabled={value <= range.min} />
      <span className={pal.value()}>{value}</span>
      <StepButton icon={Plus} label={forward} onClick={increase} disabled={value >= range.max} />
      {mark}
    </div>
  );
}

interface PalSplitEncodeProps {
  readonly config: PalSplitConfig;
  readonly names: PalNames;
  readonly n: number;
  readonly m: number;
  readonly onN: (n: number) => void;
  readonly onM: (m: number) => void;
}

const PAL_SPLIT_ENCODE = {
  steppers: { className: "flex flex-wrap gap-4" },
  clanMark: { size: 16 },
  plainStep: { className: pal.step({ tone: "plain" }) },
  resultStep: { className: pal.step({ tone: "result" }) },
} as const;

/** Rower → seat: clan n gives the factor 2ⁿ, rower m the odd number 2m + 1; their product is the seat, minus one the code. */
export function PalSplitEncode({ config, names, n, m, onN, onM }: PalSplitEncodeProps) {
  const pow = 2 ** n;
  const odd = 2 * m + 1;
  const seat = seatOf({ n, m });
  const nav = { back: config.stepBackLabel, forward: config.stepForwardLabel };

  const seatTextText = fill(config.seatStep, { pow, odd, seat, code: seat - 1, pair: fill(names.pairTemplate, { n, m }) });
  return (
    <>
      <div {...PAL_SPLIT_ENCODE.steppers}>
        <Stepper
          label={config.nLabel}
          range={config.n}
          value={n}
          onChange={onN}
          {...nav}
          mark={<PalClanMark n={n} {...PAL_SPLIT_ENCODE.clanMark} />}
        />
        <Stepper label={config.mLabel} range={config.m} value={m} onChange={onM} {...nav} />
      </div>
      <div className={pal.steps()}>
        <div {...PAL_SPLIT_ENCODE.plainStep}>
          <RichMathText text={fill(config.powStep, { n, pow })} />
        </div>
        <div {...PAL_SPLIT_ENCODE.plainStep}>
          <RichMathText text={fill(config.oddFactorStep, { m, odd })} />
        </div>
        <div {...PAL_SPLIT_ENCODE.resultStep}>
          <RichMathText text={seatTextText} />
        </div>
      </div>
      <PalHalvingChain chain={halvings(seat)} chainLabel={config.chainLabel} tallyLabel={config.tallyLabel} />
    </>
  );
}
