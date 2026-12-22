"use client";

import React from "react";
import { PiMinusBold, PiPlusBold } from "react-icons/pi";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { StepButton } from "./StepButton";
import { fill } from "./inverse-math-text";
import { decodeSteps, herbOf, ladder } from "./pairing-math";
import { LAB_LOOKS, LAB_STACKS, RANGE_TYPE } from "./lab-looks";
import { pairing } from "./PairingLabs.styles";
import type { CodePickerProps, DecodeStepsProps, PairingDecodePanelProps } from "./pairing-decode-panel-types";

const PAIRING_DECODE_PANEL = {
  codeRow: { className: "flex justify-center" },
  triangleStep: { className: pairing.step({ tone: "triangle" }) },
  aisleStep: { className: pairing.step({ tone: "aisle" }) },
} as const;

/** The triangular number below the code, then the aisle, the row and the column. */
function DecodeSteps({ configuration, code, names, row, column, triangleNumber, aisle, next }: DecodeStepsProps) {
  const pair = fill(names.pairTemplate, { n: row, m: column });
  const isInside = row < configuration.size && column < configuration.size;
  const resultClassName = pairing.step({ tone: isInside ? "result" : "warn" });
  const resultText = fill(isInside ? configuration.foundLine : configuration.outsideLine, {
    code,
    pair,
    herb: herbOf(names, { first: row, second: column }),
  });
  return (
    <div className={pairing.steps()}>
      <div {...PAIRING_DECODE_PANEL.triangleStep}>
        <RichMathText text={fill(configuration.ladderStep, { code, t: triangleNumber, s: aisle, next })} />
      </div>
      <div {...PAIRING_DECODE_PANEL.aisleStep}>
        <RichMathText text={fill(configuration.rowStep, { code, t: triangleNumber, n: row })} />
      </div>
      <div {...PAIRING_DECODE_PANEL.aisleStep}>
        <RichMathText text={fill(configuration.columnStep, { s: aisle, n: row, m: column })} />
      </div>
      <div className={resultClassName}>
        <RichMathText text={resultText} />
      </div>
    </div>
  );
}

/** Choose the code to take apart. */
function CodePicker({ onCode, code, configuration }: CodePickerProps) {
  const previousCode = () => onCode(code - 1);
  const changeCode = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) =>
    onCode(Number(target.value));
  const nextCode = () => onCode(code + 1);
  return (
    <LabelledRow
      className={LAB_STACKS.regular}
      label={configuration.codeLabel}
      labelClassName={LAB_LOOKS.smallCapsLabel}
    >
      <div className={pairing.sliderRow()}>
        <StepButton icon={PiMinusBold} label={configuration.stepBackLabel} onClick={previousCode} />
        <input
          type={RANGE_TYPE}
          min={configuration.code.min}
          max={configuration.code.max}
          value={code}
          onChange={changeCode}
          className={pairing.slider()}
          aria-label={configuration.codeLabel}
        />
        <StepButton icon={PiPlusBold} label={configuration.stepForwardLabel} onClick={nextCode} />
      </div>
      <div {...PAIRING_DECODE_PANEL.codeRow}>
        <span className={pairing.value()}>{code}</span>
      </div>
    </LabelledRow>
  );
}

const whenRungIndexOfAisle = () => "chosen" as const;
const whenRungIndexBelowAisle = () => "below" as const;
const otherwiseAbove = () => "above" as const;

/** Code → drawer: climb the ladder of triangular numbers to the last one not above the code, then n and m follow. */
export function PairingDecodePanel({ configuration, names, code, onCode }: PairingDecodePanelProps) {
  const { aisle, triangleNumber, next, first, second } = decodeSteps(code);

  const rungTone = (index: number) => {
    const isRungIndexOfAisle = (rungIndex: number) => rungIndex === aisle;
    const isRungIndexBelowAisle = (rungIndex: number) => rungIndex < aisle;
    return match(index)
      .when(isRungIndexOfAisle, whenRungIndexOfAisle)
      .when(isRungIndexBelowAisle, whenRungIndexBelowAisle)
      .otherwise(otherwiseAbove);
  };
  const renderLadderRung = (rungNumber: number, index: number) => (
    <span key={index} className={pairing.rung({ tone: rungTone(index) })}>
      {rungNumber}
    </span>
  );

  const ladderRungs = map(ladder(aisle + 2), renderLadderRung);

  return (
    <>
      <CodePicker onCode={onCode} code={code} configuration={configuration} />

      <LabelledRow
        className={LAB_STACKS.regular}
        label={configuration.ladderLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        <div className={pairing.ladder()}>{ladderRungs}</div>
      </LabelledRow>

      <DecodeSteps
        configuration={configuration}
        code={code}
        names={names}
        row={first}
        column={second}
        triangleNumber={triangleNumber}
        aisle={aisle}
        next={next}
      />
    </>
  );
}
