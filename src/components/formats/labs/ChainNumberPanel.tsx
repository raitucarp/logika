"use client";

import React, { useState } from "react";
import type { ChainNumbersCopy } from "@/data/schema/chains-lab";
import { RichMathText } from "@/components/RichMathText";
import { POLITE_UPDATES } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./function-kind-kind-math";
import { affine } from "./chain-chain-math";
import { LAB_LOOKS, RANGE_TYPE } from "./lab-looks";
import { lab } from "./lab.styles";
import { otherChain } from "./ChainLabs.styles";

const CHAIN_NUMBER_PANEL = {
  numberLabel: { className: lab.label(), htmlFor: "chn-number-x" },
  numberSlider: { id: "chn-number-x", type: RANGE_TYPE, className: otherChain.slider() },
} as const;

interface ChainNumberPanelProps {
  readonly copy: ChainNumbersCopy;
}

/** The source's example on numbers: successor then double, against double then successor. */
export function ChainNumberPanel({ copy }: ChainNumberPanelProps) {
  const [x, setX] = useState(copy.start);
  const effects = affine(copy.firstFunction, x);
  const gridX = affine(copy.secondFunction, x);
  const firstThenSecond = affine(copy.secondFunction, effects);
  const foreground = affine(copy.firstFunction, gridX);

  const changeX = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => setX(Number(target.value));
  const compareClassName = otherChain.verdict({ tone: firstThenSecond === foreground ? "ok" : "gold" });
  const rulesTex = `${copy.firstFunctionTex}, \\qquad ${copy.secondFunctionTex}`;
  const firstThenSecondTex = `g(f(${x})) = g(${effects}) = ${firstThenSecond}`;
  const secondThenFirstTex = `f(g(${x})) = f(${gridX}) = ${foreground}`;
  return (
    <LabelledRow className={otherChain.frame()} label={copy.label} labelClassName={LAB_LOOKS.capsLabel}>
      <div className={otherChain.texStack()}>
        <FormulaBox tex={rulesTex} />
        <FormulaBox tex={copy.compositeTex} />
        <FormulaBox tex={copy.reversedCompositeTex} />
      </div>
      <div className={otherChain.numberRow()}>
        <label {...CHAIN_NUMBER_PANEL.numberLabel}>{copy.inputLabel}</label>
        <input {...CHAIN_NUMBER_PANEL.numberSlider} min={copy.min} max={copy.max} value={x} onChange={changeX} />
        <span className={otherChain.numberValue()}>{x}</span>
      </div>
      <div className={otherChain.pair()}>
        <FormulaBox className={otherChain.texStack()} tex={firstThenSecondTex} />
        <FormulaBox className={otherChain.texStack()} tex={secondThenFirstTex} />
      </div>
      <p className={compareClassName} aria-live={POLITE_UPDATES}>
        <RichMathText text={fill(copy.compareTemplate, { x, gf: firstThenSecond, fg: foreground })} />
      </p>
      <RichLine className={otherChain.hint()} text={copy.note} />
    </LabelledRow>
  );
}
