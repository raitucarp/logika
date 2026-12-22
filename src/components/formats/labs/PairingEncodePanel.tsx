"use client";

import React from "react";
import { PiMinusBold, PiPlusBold, PiArrowCounterClockwiseBold } from "react-icons/pi";
import { match } from "ts-pattern";
import type { PairingBenchConfiguration, PairingDrawer, PairingNames } from "@/data/schema/pairing-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { StepButton } from "./StepButton";
import { fill } from "./inverse-math-text";
import { decode, encodeSteps } from "./pairing-math";
import { LAB_LOOKS, LAB_STACKS, RANGE_TYPE } from "./lab-looks";
import { pairing } from "./PairingLabs.styles";
import { PairingEncodeSteps } from "./PairingEncodeSteps";

interface PairingEncodePanelProps {
  readonly configuration: PairingBenchConfiguration;
  readonly names: PairingNames;
  readonly target: PairingDrawer;
  readonly count: number;
  readonly limit: number;
  readonly onCount: (count: number) => void;
}

const PAIRING_ENCODE_PANEL = {
  countSlider: { type: RANGE_TYPE, min: 0, className: pairing.slider() },
} as const;

/** Drawer → code in three short steps, then the same number reached by counting drawer after drawer along the zig-zag. */
export function PairingEncodePanel({ configuration, names, target, count, limit, onCount }: PairingEncodePanelProps) {
  const { code } = encodeSteps(target);
  const pairOf = ({ first, second }: PairingDrawer) => fill(names.pairTemplate, { n: first, m: second });
  const pair = pairOf(target);
  const last = count - 1;
  const isLastCodeBelowCode = (lastCode: number) => lastCode < code;
  const whenLastCodeBelowCode = () => fill(configuration.countAhead, { left: code - last, pair });
  const isLastCodeOfCode = (lastCode: number) => lastCode === code;
  const whenLastCodeOfCode = () => fill(configuration.countMatch, { code, pair });
  const otherwiseCountNote = () => fill(configuration.countPast, { code, pair });
  const countNote = match(last)
    .when(isLastCodeBelowCode, whenLastCodeBelowCode)
    .when(isLastCodeOfCode, whenLastCodeOfCode)
    .otherwise(otherwiseCountNote);

  const countLess = () => onCount(count - 1);
  const changeCount = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) =>
    onCount(Number(target.value));
  const countMore = () => onCount(count + 1);
  const resetCount = () => onCount(0);
  const countLine =
    count > 0 ? (
      <RichLine
        className={pairing.note()}
        text={fill(configuration.countLine, { k: last, pair: pairOf(decode(last)) })}
      />
    ) : null;
  return (
    <>
      <PairingEncodeSteps configuration={configuration} names={names} target={target} pair={pair} />

      <LabelledRow
        className={LAB_STACKS.regular}
        label={configuration.countLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        <div className={pairing.sliderRow()}>
          <StepButton icon={PiMinusBold} label={configuration.stepBackLabel} onClick={countLess} />
          <input
            {...PAIRING_ENCODE_PANEL.countSlider}
            max={limit}
            value={count}
            onChange={changeCount}
            aria-label={configuration.countLabel}
          />
          <StepButton icon={PiPlusBold} label={configuration.stepForwardLabel} onClick={countMore} />
        </div>
        <div className={pairing.row()}>
          <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.resetLabel} onClick={resetCount} />
        </div>
        {countLine}
        <div className={pairing.verdict({ ok: last === code })}>
          <RichMathText text={countNote} />
        </div>
      </LabelledRow>
    </>
  );
}
