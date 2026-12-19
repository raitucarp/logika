"use client";

import React, { useState } from "react";
import type { ChnNumbersCopy } from "@/data/schema/chains-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./fnk-kind-math";
import { affine } from "./chn-chain-math";
import { lab } from "./lab.styles";
import { chn } from "./ChainLabs.styles";

/** The source's example on numbers: successor then double, against double then successor. */
export function ChnNumberPanel({ copy }: { readonly copy: ChnNumbersCopy }) {
  const [x, setX] = useState(copy.start);
  const fx = affine(copy.f, x);
  const gx = affine(copy.g, x);
  const gf = affine(copy.g, fx);
  const fg = affine(copy.f, gx);

  const changeX = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => setX(Number(target.value));
  const compareClassName = chn.verdict({ tone: gf === fg ? "ok" : "gold" });
  return (
    <div className={chn.frame()}>
      <span className={lab.label({ caps: true })}>{copy.label}</span>
      <div className={chn.texStack()}>
        <div><MathTex tex={`${copy.fTex}, \\qquad ${copy.gTex}`} /></div>
        <div><MathTex tex={copy.gfTex} /></div>
        <div><MathTex tex={copy.fgTex} /></div>
      </div>
      <div className={chn.numberRow()}>
        <label className={lab.label()} htmlFor="chn-number-x">{copy.inputLabel}</label>
        <input
          id="chn-number-x"
          type="range"
          min={copy.min}
          max={copy.max}
          value={x}
          onChange={changeX}
          className={chn.slider()}
        />
        <span className={chn.numberValue()}>{x}</span>
      </div>
      <div className={chn.pair()}>
        <div className={chn.texStack()}><MathTex tex={`g(f(${x})) = g(${fx}) = ${gf}`} /></div>
        <div className={chn.texStack()}><MathTex tex={`f(g(${x})) = f(${gx}) = ${fg}`} /></div>
      </div>
      <p className={compareClassName} aria-live="polite">
        <RichMathText text={fill(copy.compareTemplate, { x, gf, fg })} />
      </p>
      <p className={chn.hint()}><RichMathText text={copy.note} /></p>
    </div>
  );
}
