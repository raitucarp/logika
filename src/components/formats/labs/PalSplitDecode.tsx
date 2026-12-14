"use client";

import React from "react";
import { Minus, Plus } from "lucide-react";
import type { PalNames, PalSplitConfig } from "@/data/schema/pairing-alt-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { splitSteps } from "./pal-math";
import { PalHalvingChain } from "./PalHalvingChain";
import { lab } from "./lab.styles";
import { pal } from "./PairingAltLabs.styles";

interface PalSplitDecodeProps {
  config: PalSplitConfig;
  names: PalNames;
  seat: number;
  useCode: boolean;
  onSeat: (seat: number) => void;
}

/** Seat (or code + 1) → rower: halve until odd; the number of halvings is the clan n, the odd end is 2m + 1. */
export function PalSplitDecode({ config, names, seat, useCode, onSeat }: PalSplitDecodeProps) {
  const { chain, odd, n, m, pow, code } = splitSteps(seat);
  const shown = useCode ? code : seat;
  const offset = useCode ? 1 : 0;
  const label = useCode ? config.codeInputLabel : config.seatInputLabel;

  return (
    <>
      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{label}</span>
        <div className={pal.sliderRow()}>
          <button type="button" aria-label={config.stepBackLabel} onClick={() => onSeat(seat - 1)} className={lab.toggle({ shape: "circle", outlined: true })}>
            <Minus className="mx-auto h-4 w-4" />
          </button>
          <input
            type="range"
            min={config.seat.min - offset}
            max={config.seat.max - offset}
            value={shown}
            onChange={(e) => onSeat(Number(e.target.value) + offset)}
            className={pal.slider()}
            aria-label={label}
          />
          <button type="button" aria-label={config.stepForwardLabel} onClick={() => onSeat(seat + 1)} className={lab.toggle({ shape: "circle", outlined: true })}>
            <Plus className="mx-auto h-4 w-4" />
          </button>
        </div>
        <div className="flex justify-center"><span className={pal.value()}>{shown}</span></div>
        {useCode && <p className={pal.note()}><RichMathText text={fill(config.codeSeatLine, { code, seat })} /></p>}
      </div>

      <PalHalvingChain chain={chain} chainLabel={config.chainLabel} tallyLabel={config.tallyLabel} />

      <div className={pal.steps()}>
        <div className={pal.step({ tone: "gold" })}>
          <RichMathText text={n === 0 ? fill(config.oddStep, { seat }) : fill(config.splitStep, { seat, chain: chain.join(" → "), n, odd })} />
        </div>
        <div className={pal.step({ tone: "result" })}>
          <RichMathText text={fill(config.readStep, { n, odd, m, pair: fill(names.pairTemplate, { n, m }) })} />
        </div>
        <div className={pal.step({ tone: "plain" })}>
          <RichMathText text={fill(config.backStep, { n, m, pow, odd, seat, code })} />
        </div>
      </div>
    </>
  );
}
