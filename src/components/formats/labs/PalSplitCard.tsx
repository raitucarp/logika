"use client";

import React from "react";
import { Hash } from "lucide-react";
import type { PalNames, PalSplitConfig } from "@/data/schema/pairing-alt-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { fill } from "./inv-math";
import { codeOf, rowerAt } from "./pal-math";
import { zigzag } from "./pai-math";
import { PalSplitDecode } from "./PalSplitDecode";
import { PalSplitEncode } from "./PalSplitEncode";
import { usePalSplit } from "./use-pal-split";
import { LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { pal } from "./PairingAltLabs.styles";

const PAL_SPLIT_CARD_ZIGZAG_BOX = { className: pal.texBox({ className: "mb-2" }) } as const;

/**
 * Lab 2 · splitting the jalur in two. Decoding: halve a seat until it is odd; the halvings count the clan n
 * and the odd end is 2m + 1. Encoding: 2ⁿ(2m + 1) − 1. Beside it, the zig-zag code of the same pair.
 */
export function PalSplitCard({ config, names }: { readonly config: PalSplitConfig; readonly names: PalNames }) {
  const split = usePalSplit(config);
  const isDecoding = split.mode === "decode";
  const pair = isDecoding ? rowerAt(split.seat) : { n: split.n, m: split.m };

  const showDecode = () => split.switchTo("decode");
  const showEncode = () => split.switchTo("encode");
  const codeSwitchLabel = split.isCodeUsed ? config.seatSwitchLabel : config.codeSwitchLabel;
  const codeButtonClassName = lab.toggle({ active: split.isCodeUsed, outlined: true });
  const codeSwitch = isDecoding ? (
    <LabAction icon={Hash} label={codeSwitchLabel} onClick={split.toggleCode} className={codeButtonClassName} />
  ) : null;
  const modePanel = isDecoding ? (
    <PalSplitDecode config={config} names={names} seat={split.seat} isCodeUsed={split.isCodeUsed} onSeat={split.setSeat} />
  ) : (
    <PalSplitEncode config={config} names={names} n={split.n} m={split.m} onN={split.setN} onM={split.setM} />
  );
  return (
    <LabCard tone={LAB_TONES.gold} heading={config}>
      <div className={pal.row()}>
        <div className={lab.segment()}>
          <button type={BUTTON_TYPE} onClick={showDecode} className={lab.segmentItem({ active: isDecoding })}>
            {config.decodeLabel}
          </button>
          <button type={BUTTON_TYPE} onClick={showEncode} className={lab.segmentItem({ active: !isDecoding })}>
            {config.encodeLabel}
          </button>
        </div>
        {codeSwitch}
      </div>
      <FormulaBox className={pal.texBox()} tex={names.formulaTex} />

      <div className={pal.panel()}>{modePanel}</div>

      <div className={pal.note()}>
        <FormulaBox className={PAL_SPLIT_CARD_ZIGZAG_BOX.className} tex={config.zigzagTex} />
        <RichMathText text={fill(config.compareStep, { n: pair.n, m: pair.m, zig: zigzag(pair), code: codeOf(pair) })} />
      </div>
    </LabCard>
  );
}
