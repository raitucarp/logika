"use client";

import React from "react";
import { RichMathText } from "@/components/RichMathText";
import { text } from "@/components/ui/recipes";
import { RANGE_TYPE } from "./lab-looks";
import { lab } from "./lab.styles";
import { realLine } from "./RealLineLabs.styles";
import type { SliderProps } from "./real-line-squares-card-types";

export function Slider({ label, min, max, value, onChange }: SliderProps) {
  const changeValue = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) =>
    onChange(Number(target.value));
  return (
    <label className={realLine.sliderRow()}>
      <span className={lab.label()}>
        <RichMathText text={label} />
      </span>
      <input type={RANGE_TYPE} min={min} max={max} value={value} onChange={changeValue} className={realLine.slider()} />
      <span className={realLine.value()}>{value}</span>
    </label>
  );
}

export const REAL_LINE_SQUARES_CARD = {
  gridNote: { className: text({ leading: "none", className: "text-xs" }) },
  panelSlider: { min: 1 },
} as const;
