"use client";

import React from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { match } from "ts-pattern";
import type { PaiBenchConfig, PaiDrawer, PaiNames } from "@/data/schema/pairing-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { StepButton } from "./StepButton";
import { fill } from "./inv-math";
import { decode, encodeSteps, herbOf } from "./pai-math";
import { LAB_LOOKS, LAB_STACKS, RANGE_TYPE } from "./lab-looks";
import { pai } from "./PairingLabs.styles";

interface PaiEncodePanelProps {
  readonly config: PaiBenchConfig;
  readonly names: PaiNames;
  readonly target: PaiDrawer;
  readonly count: number;
  readonly limit: number;
  readonly onCount: (count: number) => void;
}

const PAI_ENCODE_PANEL = {
  aisleStep: { className: pai.step({ tone: "aisle" }) },
  triangleStep: { className: pai.step({ tone: "triangle" }) },
  resultStep: { className: pai.step({ tone: "result" }) },
  countSlider: { type: RANGE_TYPE, min: 0, className: pai.slider() },
} as const;

/** Drawer → code in three short steps, then the same number reached by counting drawer after drawer along the zig-zag. */
export function PaiEncodePanel({ config, names, target, count, limit, onCount }: PaiEncodePanelProps) {
  const { s, sum, t, code } = encodeSteps(target);
  const pairOf = ({ n, m }: PaiDrawer) => fill(names.pairTemplate, { n, m });
  const pair = pairOf(target);
  const last = count - 1;
  const countNote = match(last)
    .when(
      (k) => k < code,
      () => fill(config.countAhead, { left: code - last, pair }),
    )
    .when(
      (k) => k === code,
      () => fill(config.countMatch, { code, pair }),
    )
    .otherwise(() => fill(config.countPast, { code, pair }));

  const countLess = () => onCount(count - 1);
  const changeCount = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => onCount(Number(target.value));
  const countMore = () => onCount(count + 1);
  const resetCount = () => onCount(0);
  const countLine =
    count > 0 ? <RichLine className={pai.note()} text={fill(config.countLine, { k: last, pair: pairOf(decode(last)) })} /> : null;
  return (
    <>
      <div className={pai.steps()}>
        <div {...PAI_ENCODE_PANEL.aisleStep}>
          <RichMathText text={fill(config.diagonalStep, { n: target.n, m: target.m, s })} />
        </div>
        <div {...PAI_ENCODE_PANEL.triangleStep}>
          <RichMathText text={fill(config.triangleStep, { s, sum, t })} />
        </div>
        <div {...PAI_ENCODE_PANEL.resultStep}>
          <RichMathText text={fill(config.shiftStep, { t, n: target.n, code, pair, herb: herbOf(names, target) })} />
        </div>
      </div>

      <LabelledRow className={LAB_STACKS.regular} label={config.countLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <div className={pai.sliderRow()}>
          <StepButton icon={Minus} label={config.stepBackLabel} onClick={countLess} />
          <input {...PAI_ENCODE_PANEL.countSlider} max={limit} value={count} onChange={changeCount} aria-label={config.countLabel} />
          <StepButton icon={Plus} label={config.stepForwardLabel} onClick={countMore} />
        </div>
        <div className={pai.row()}>
          <LabAction icon={RotateCcw} label={config.resetLabel} onClick={resetCount} />
        </div>
        {countLine}
        <div className={pai.verdict({ ok: last === code })}>
          <RichMathText text={countNote} />
        </div>
      </LabelledRow>
    </>
  );
}
