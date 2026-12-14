"use client";

import React from "react";
import { Minus, Plus } from "lucide-react";
import { clamp } from "lodash-es";
import { RichMathText } from "@/components/RichMathText";
import { lab } from "./lab.styles";
import { zig } from "./ZigzagLabs.styles";

interface ZigStepperProps {
  label: string;
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
}

/** A labelled − value + counter for a row, a column or a tally number. */
export function ZigStepper({ label, value, min = 0, max, onChange }: ZigStepperProps) {
  const set = (v: number) => onChange(clamp(v, min, max));
  return (
    <div className={zig.pickCell()}>
      <span className={lab.label({ size: "xs", caps: true })}><RichMathText text={label} /></span>
      <div className={zig.stepper()}>
        <button type="button" aria-label="−" className={zig.stepButton()} disabled={value <= min} onClick={() => set(value - 1)}>
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className={zig.stepValue()}>{value}</span>
        <button type="button" aria-label="+" className={zig.stepButton()} disabled={value >= max} onClick={() => set(value + 1)}>
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
