"use client";

import React, { useState } from "react";
import type { ChnNumbersCopy } from "@/data/schema/chains-lab";
import { RichMathText } from "@/components/RichMathText";
import { POLITE_UPDATES } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./fnk-kind-math";
import { affine } from "./chn-chain-math";
import { LAB_LOOKS, RANGE_TYPE } from "./lab-looks";
import { lab } from "./lab.styles";
import { chn } from "./ChainLabs.styles";

const CHN_NUMBER_PANEL = {
  numberLabel: { className: lab.label(), htmlFor: "chn-number-x" },
  numberSlider: { id: "chn-number-x", type: RANGE_TYPE, className: chn.slider() },
} as const;

/** The source's example on numbers: successor then double, against double then successor. */
export function ChnNumberPanel({ copy }: { readonly copy: ChnNumbersCopy }) {
  const [x, setX] = useState(copy.start);
  const fx = affine(copy.f, x);
  const gx = affine(copy.g, x);
  const gf = affine(copy.g, fx);
  const fg = affine(copy.f, gx);

  const changeX = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => setX(Number(target.value));
  const compareClassName = chn.verdict({ tone: gf === fg ? "ok" : "gold" });
  const rulesTex = `${copy.fTex}, \\qquad ${copy.gTex}`;
  const firstThenSecondTex = `g(f(${x})) = g(${fx}) = ${gf}`;
  const secondThenFirstTex = `f(g(${x})) = f(${gx}) = ${fg}`;
  return (
    <LabelledRow className={chn.frame()} label={copy.label} labelClassName={LAB_LOOKS.capsLabel}>
      <div className={chn.texStack()}>
        <FormulaBox tex={rulesTex} />
        <FormulaBox tex={copy.gfTex} />
        <FormulaBox tex={copy.fgTex} />
      </div>
      <div className={chn.numberRow()}>
        <label {...CHN_NUMBER_PANEL.numberLabel}>{copy.inputLabel}</label>
        <input {...CHN_NUMBER_PANEL.numberSlider} min={copy.min} max={copy.max} value={x} onChange={changeX} />
        <span className={chn.numberValue()}>{x}</span>
      </div>
      <div className={chn.pair()}>
        <FormulaBox className={chn.texStack()} tex={firstThenSecondTex} />
        <FormulaBox className={chn.texStack()} tex={secondThenFirstTex} />
      </div>
      <p className={compareClassName} aria-live={POLITE_UPDATES}>
        <RichMathText text={fill(copy.compareTemplate, { x, gf, fg })} />
      </p>
      <RichLine className={chn.hint()} text={copy.note} />
    </LabelledRow>
  );
}
