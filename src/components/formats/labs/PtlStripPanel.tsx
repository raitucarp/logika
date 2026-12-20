"use client";

import React, { useState } from "react";
import { map, range, round } from "lodash-es";
import type { PtlStripConfig } from "@/data/schema/partial-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import { fillSlots } from "./ptl-book-math";
import { decimalPlain, decimalTex, fractionPlain, fractionTex, reciprocal } from "./ptl-strip-math";
import { ptl } from "./PartialLabs.styles";
import { W, PAD, TOP_Y, LOW_Y, PTL_STRIP_PANEL, DefinedStrand, UndefinedStrand, StripAxis, ArgumentSlider } from "./PtlStripPanel-parts";

/** The example f(x) = 1/x on a strip of the real line: every x has its value below it, except x = 0. */
export function PtlStripPanel({ config }: { readonly config: PtlStripConfig }) {
  const [x, setX] = useState(config.start);
  const { min, max, step } = config;
  const px = (v: number) => round(PAD + ((Math.max(min, Math.min(max, v)) - min) / (max - min)) * (W - 2 * PAD), 2);
  const value = reciprocal(x, step);
  const grid = map(range(0, Math.round((max - min) / step) + 1), (k) => round(min + k * step, 4));
  const slots = value ? { x: decimalPlain(x), y: fractionPlain(value) } : { x: "0", y: "" };
  const texSlots = value ? { x: decimalTex(x), y: fractionTex(value) } : { x: "0", y: "" };

  const strandPaths = map(grid, (g) => {
    const r = reciprocal(g, step);
    if (!r || Math.abs(r.value) > max) return null;
    const ghostArrowKey = `ghost-${g}`;
    const ghostArrowPath = `M${px(g)} ${TOP_Y} L${px(r.value)} ${LOW_Y}`;
    return <path key={ghostArrowKey} d={ghostArrowPath} {...PTL_STRIP_PANEL.ghostArrow} />;
  });
  const axes = map([TOP_Y, LOW_Y], (y) => <StripAxis key={y} min={min} max={max} px={px} y={y} />);
  const zeroX = px(0);
  const pickedStrand = value ? <DefinedStrand x={px(x)} y={px(value.value)} /> : <UndefinedStrand x={zeroX} />;
  const changeX = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => setX(Number(target.value));
  const valueTex = value ? fillSlots(config.definedTex, texSlots) : config.undefinedTex;
  const valueNote = value ? fillSlots(config.definedNote, slots) : config.undefinedNote;
  return (
    <div {...PTL_STRIP_PANEL.stripFrame}>
      <div>
        <h3 {...PTL_STRIP_PANEL.stripTitle}>
          <RichMathText text={config.title} />
        </h3>
        <RichLine className={PTL_STRIP_PANEL.stripHint.className} text={config.hint} />
      </div>
      <svg {...PTL_STRIP_PANEL.drawing}>
        <text {...PTL_STRIP_PANEL.argumentRowName}>{config.argLine}</text>
        <text {...PTL_STRIP_PANEL.valueRowName}>{config.valueLine}</text>
        {strandPaths}
        {axes}
        {pickedStrand}
      </svg>
      <ArgumentSlider config={config} min={min} max={max} step={step} x={x} changeX={changeX} />
      <div className={ptl.listing()}>
        <MathTex tex={valueTex} />
        <MathTex tex={config.domTex} />
      </div>
      <RichLine className={ptl.note()} text={valueNote} />
    </div>
  );
}
