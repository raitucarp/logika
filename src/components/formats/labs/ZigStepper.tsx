"use client";

import React from "react";
import { PiMinusBold, PiPlusBold } from "react-icons/pi";
import { clamp } from "lodash-es";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { LAB_LOOKS } from "./lab-looks";
import { zig } from "./ZigzagLabs.styles";

interface ZigStepperProps {
  readonly label: string;
  readonly value: number;
  readonly min?: number;
  readonly max: number;
  readonly onChange: (value: number) => void;
}

const ZIG_STEPPER = {
  decreaseButton: { type: BUTTON_TYPE, "aria-label": "−", className: zig.stepButton() },
  increaseButton: { type: BUTTON_TYPE, "aria-label": "+", className: zig.stepButton() },
} as const;

/** A labelled − value + counter for a row, a column or a tally number. */
export function ZigStepper({ label, value, min = 0, max, onChange }: ZigStepperProps) {
  const set = (nextValue: number) => onChange(clamp(nextValue, min, max));
  const decrease = () => set(value - 1);
  const increase = () => set(value + 1);
  return (
    <div className={zig.pickCell()}>
      <span className={LAB_LOOKS.smallCapsLabel}>
        <RichMathText text={label} />
      </span>
      <div className={zig.stepper()}>
        <button {...ZIG_STEPPER.decreaseButton} disabled={value <= min} onClick={decrease}>
          <PiMinusBold className={ICON_SIZES.sm} />
        </button>
        <span className={zig.stepValue()}>{value}</span>
        <button {...ZIG_STEPPER.increaseButton} disabled={value >= max} onClick={increase}>
          <PiPlusBold className={ICON_SIZES.sm} />
        </button>
      </div>
    </div>
  );
}
