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
  readonly config: PalSplitConfig;
  readonly names: PalNames;
  readonly seat: number;
  readonly isCodeUsed: boolean;
  readonly onSeat: (seat: number) => void;
}

/** Seat (or code + 1) → rower: halve until odd; the number of halvings is the clan n, the odd end is 2m + 1. */
export function PalSplitDecode({ config, names, seat, isCodeUsed, onSeat }: PalSplitDecodeProps) {
  const { chain, odd, n, m, pow, code } = splitSteps(seat);
  const shown = isCodeUsed ? code : seat;
  const offset = isCodeUsed ? 1 : 0;
  const label = isCodeUsed ? config.codeInputLabel : config.seatInputLabel;

  const previousSeat = () => onSeat(seat - 1);
  const changeSeat = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => onSeat(Number(target.value) + offset);
  const nextSeat = () => onSeat(seat + 1);
  const codeSeatLine = isCodeUsed ? <p className={pal.note()}><RichMathText text={fill(config.codeSeatLine, { code, seat })} /></p> : null;
  const splitText = n === 0 ? fill(config.oddStep, { seat }) : fill(config.splitStep, { seat, chain: chain.join(" → "), n, odd });
  return (
    <>
      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{label}</span>
        <div className={pal.sliderRow()}>
          <button type="button" aria-label={config.stepBackLabel} onClick={previousSeat} className={lab.toggle({ shape: "circle", outlined: true })}>
            <Minus className="mx-auto h-4 w-4" />
          </button>
          <input
            type="range"
            min={config.seat.min - offset}
            max={config.seat.max - offset}
            value={shown}
            onChange={changeSeat}
            className={pal.slider()}
            aria-label={label}
          />
          <button type="button" aria-label={config.stepForwardLabel} onClick={nextSeat} className={lab.toggle({ shape: "circle", outlined: true })}>
            <Plus className="mx-auto h-4 w-4" />
          </button>
        </div>
        <div className="flex justify-center"><span className={pal.value()}>{shown}</span></div>
        {codeSeatLine}
      </div>

      <PalHalvingChain chain={chain} chainLabel={config.chainLabel} tallyLabel={config.tallyLabel} />

      <div className={pal.steps()}>
        <div className={pal.step({ tone: "gold" })}>
          <RichMathText text={splitText} />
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
