"use client";

import React from "react";
import { Minus, Plus } from "lucide-react";
import type { PalNames, PalRange, PalSplitConfig } from "@/data/schema/pairing-alt-lab";
import { RichMathText } from "@/components/RichMathText";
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
      <span className={lab.label()}><RichMathText text={label} /></span>
      <button type="button" aria-label={back} disabled={value <= range.min} onClick={decrease} className={lab.toggle({ shape: "circle", outlined: true })}>
        <Minus className="mx-auto h-4 w-4" />
      </button>
      <span className={pal.value()}>{value}</span>
      <button type="button" aria-label={forward} disabled={value >= range.max} onClick={increase} className={lab.toggle({ shape: "circle", outlined: true })}>
        <Plus className="mx-auto h-4 w-4" />
      </button>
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

/** Rower → seat: clan n gives the factor 2ⁿ, rower m the odd number 2m + 1; their product is the seat, minus one the code. */
export function PalSplitEncode({ config, names, n, m, onN, onM }: PalSplitEncodeProps) {
  const pow = 2 ** n;
  const odd = 2 * m + 1;
  const seat = seatOf({ n, m });
  const nav = { back: config.stepBackLabel, forward: config.stepForwardLabel };

  return (
    <>
      <div className="flex flex-wrap gap-4">
        <Stepper label={config.nLabel} range={config.n} value={n} onChange={onN} {...nav} mark={<PalClanMark n={n} size={16} />} />
        <Stepper label={config.mLabel} range={config.m} value={m} onChange={onM} {...nav} />
      </div>
      <div className={pal.steps()}>
        <div className={pal.step({ tone: "plain" })}><RichMathText text={fill(config.powStep, { n, pow })} /></div>
        <div className={pal.step({ tone: "plain" })}><RichMathText text={fill(config.oddFactorStep, { m, odd })} /></div>
        <div className={pal.step({ tone: "result" })}>
          <RichMathText text={fill(config.seatStep, { pow, odd, seat, code: seat - 1, pair: fill(names.pairTemplate, { n, m }) })} />
        </div>
      </div>
      <PalHalvingChain chain={halvings(seat)} chainLabel={config.chainLabel} tallyLabel={config.tallyLabel} />
    </>
  );
}
