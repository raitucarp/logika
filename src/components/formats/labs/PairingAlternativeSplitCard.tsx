"use client";

import React from "react";
import { PiHashBold } from "react-icons/pi";
import type { PairingAlternativeNames, PairingAlternativeSplitConfiguration } from "@/data/schema/pairing-alt-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { fill } from "./inverse-math-text";
import { codeOf, rowerAt } from "./pairing-alternative-math";
import { zigzag } from "./pairing-math";
import { PairingAlternativeSplitDecode } from "./PairingAlternativeSplitDecode";
import { PairingAlternativeSplitEncode } from "./PairingAlternativeSplitEncode";
import { usePairingAlternativeSplit } from "./use-pairing-alternative-split";
import { LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { pairingAlternative } from "./PairingAltLabs.styles";

const PAIRING_ALTERNATIVE_SPLIT_CARD_ZIGZAG_BOX = {
  className: pairingAlternative.texBox({ className: "mb-2" }),
} as const;

interface PairingAlternativeSplitCardProps {
  readonly configuration: PairingAlternativeSplitConfiguration;
  readonly names: PairingAlternativeNames;
}

/**
 * Lab 2 · splitting the jalur in two. Decoding: halve a seat until it is odd; the halvings count the clan n
 * and the odd end is 2m + 1. Encoding: 2ⁿ(2m + 1) − 1. Beside it, the zig-zag code of the same pair.
 */
export function PairingAlternativeSplitCard({ configuration, names }: PairingAlternativeSplitCardProps) {
  const split = usePairingAlternativeSplit(configuration);
  const isDecoding = split.mode === "decode";
  const pair = isDecoding ? rowerAt(split.seat) : { first: split.clanNumber, second: split.memberNumber };

  const showDecode = () => split.switchTo("decode");
  const showEncode = () => split.switchTo("encode");
  const codeSwitchLabel = split.isCodeUsed ? configuration.seatSwitchLabel : configuration.codeSwitchLabel;
  const codeButtonClassName = lab.toggle({ active: split.isCodeUsed, outlined: true });
  const codeSwitch = isDecoding ? (
    <LabAction icon={PiHashBold} label={codeSwitchLabel} onClick={split.toggleCode} className={codeButtonClassName} />
  ) : null;
  const modePanel = isDecoding ? (
    <PairingAlternativeSplitDecode
      configuration={configuration}
      names={names}
      seat={split.seat}
      isCodeUsed={split.isCodeUsed}
      onSeat={split.setSeat}
    />
  ) : (
    <PairingAlternativeSplitEncode
      configuration={configuration}
      names={names}
      clanIndex={split.clanNumber}
      rowerIndex={split.memberNumber}
      onClan={split.setClanNumber}
      onRower={split.setMemberNumber}
    />
  );
  return (
    <LabCard tone={LAB_TONES.gold} heading={configuration}>
      <div className={pairingAlternative.row()}>
        <div className={lab.segment()}>
          <button type={BUTTON_TYPE} onClick={showDecode} className={lab.segmentItem({ active: isDecoding })}>
            {configuration.decodeLabel}
          </button>
          <button type={BUTTON_TYPE} onClick={showEncode} className={lab.segmentItem({ active: !isDecoding })}>
            {configuration.encodeLabel}
          </button>
        </div>
        {codeSwitch}
      </div>
      <FormulaBox className={pairingAlternative.texBox()} tex={names.formulaTex} />

      <div className={pairingAlternative.panel()}>{modePanel}</div>

      <div className={pairingAlternative.note()}>
        <FormulaBox className={PAIRING_ALTERNATIVE_SPLIT_CARD_ZIGZAG_BOX.className} tex={configuration.zigzagTex} />
        <RichMathText
          text={fill(configuration.compareStep, {
            n: pair.first,
            m: pair.second,
            zig: zigzag(pair),
            code: codeOf(pair),
          })}
        />
      </div>
    </LabCard>
  );
}
