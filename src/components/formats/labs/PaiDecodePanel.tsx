"use client";

import React from "react";
import { Minus, Plus } from "lucide-react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { PaiBenchConfig, PaiNames } from "@/data/schema/pairing-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { StepButton } from "./StepButton";
import { fill } from "./inv-math";
import { decodeSteps, herbOf, ladder } from "./pai-math";
import { LAB_LOOKS, LAB_STACKS, RANGE_TYPE } from "./lab-looks";
import { pai } from "./PairingLabs.styles";

interface PaiDecodePanelProps {
  readonly config: PaiBenchConfig;
  readonly names: PaiNames;
  readonly code: number;
  readonly onCode: (code: number) => void;
}

const PAI_DECODE_PANEL = {
  codeRow: { className: "flex justify-center" },
  triangleStep: { className: pai.step({ tone: "triangle" }) },
  aisleStep: { className: pai.step({ tone: "aisle" }) },
} as const;

interface DecodeStepsProps {
  readonly config: PaiBenchConfig;
  readonly code: number;
  readonly names: PaiNames;
  readonly n: number;
  readonly m: number;
  readonly t: number;
  readonly s: number;
  readonly next: number;
}

/** The triangular number below the code, then the aisle, the row and the column. */
function DecodeSteps({ config, code, names, n, m, t, s, next }: DecodeStepsProps) {
  const pair = fill(names.pairTemplate, { n, m });
  const isInside = n < config.size && m < config.size;
  const resultClassName = pai.step({ tone: isInside ? "result" : "warn" });
  const resultText = fill(isInside ? config.foundLine : config.outsideLine, { code, pair, herb: herbOf(names, { n, m }) });
  return (
    <div className={pai.steps()}>
      <div {...PAI_DECODE_PANEL.triangleStep}>
        <RichMathText text={fill(config.ladderStep, { code, t, s, next })} />
      </div>
      <div {...PAI_DECODE_PANEL.aisleStep}>
        <RichMathText text={fill(config.rowStep, { code, t, n })} />
      </div>
      <div {...PAI_DECODE_PANEL.aisleStep}>
        <RichMathText text={fill(config.colStep, { s, n, m })} />
      </div>
      <div className={resultClassName}>
        <RichMathText text={resultText} />
      </div>
    </div>
  );
}

interface CodePickerProps {
  readonly onCode: (code: number) => void;
  readonly code: number;
  readonly config: PaiBenchConfig;
}

/** Choose the code to take apart. */
function CodePicker({ onCode, code, config }: CodePickerProps) {
  const previousCode = () => onCode(code - 1);
  const changeCode = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => onCode(Number(target.value));
  const nextCode = () => onCode(code + 1);
  return (
    <LabelledRow className={LAB_STACKS.regular} label={config.codeLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <div className={pai.sliderRow()}>
        <StepButton icon={Minus} label={config.stepBackLabel} onClick={previousCode} />
        <input
          type={RANGE_TYPE}
          min={config.code.min}
          max={config.code.max}
          value={code}
          onChange={changeCode}
          className={pai.slider()}
          aria-label={config.codeLabel}
        />
        <StepButton icon={Plus} label={config.stepForwardLabel} onClick={nextCode} />
      </div>
      <div {...PAI_DECODE_PANEL.codeRow}>
        <span className={pai.value()}>{code}</span>
      </div>
    </LabelledRow>
  );
}

/** Code → drawer: climb the ladder of triangular numbers to the last one not above the code, then n and m follow. */
export function PaiDecodePanel({ config, names, code, onCode }: PaiDecodePanelProps) {
  const { s, t, next, n, m } = decodeSteps(code);

  const rungTone = (i: number) =>
    match(i)
      .when(
        (k) => k === s,
        () => "chosen" as const,
      )
      .when(
        (k) => k < s,
        () => "below" as const,
      )
      .otherwise(() => "above" as const);

  const ladderRungs = map(ladder(s + 2), (v, i) => (
    <span key={i} className={pai.rung({ tone: rungTone(i) })}>
      {v}
    </span>
  ));

  return (
    <>
      <CodePicker onCode={onCode} code={code} config={config} />

      <LabelledRow className={LAB_STACKS.regular} label={config.ladderLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <div className={pai.ladder()}>{ladderRungs}</div>
      </LabelledRow>

      <DecodeSteps config={config} code={code} names={names} n={n} m={m} t={t} s={s} next={next} />
    </>
  );
}
