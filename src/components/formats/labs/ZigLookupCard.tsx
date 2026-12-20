"use client";

import React, { useState } from "react";
import type { ZigLookupConfiguration } from "@/data/schema/zigzag-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { ZigStepper } from "./ZigStepper";
import { ZigNumberWalk, ZigPanWalk } from "./ZigLookupWalk";
import { ZigSourceArray } from "./ZigSourceArray";
import { fillSlots, panSlots, zigCode, zigPan, type Pan } from "./zig-math";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { zig } from "./ZigzagLabs.styles";

type Mode = "pan" | "number";

const ZIG_LOOKUP_CARD_GOOD_VERDICT = { className: zig.verdict({ tone: "good" }) } as const;

interface ZigLookupCardProps {
  readonly configuration: ZigLookupConfiguration;
}

/** Lab 2 · Nurul's tally book: from a pan to its number by walking the short diagonals, and from a number back to its pan. */
export function ZigLookupCard({ configuration }: ZigLookupCardProps) {
  const [mode, setMode] = useState<Mode>("pan");
  const [pan, setPan] = useState<Pan>(configuration.start.pan);
  const [tallyNumber, setTallyNumber] = useState(configuration.start.number);
  const shown = mode === "pan" ? pan : zigPan(tallyNumber);
  const code = mode === "pan" ? zigCode(pan) : tallyNumber;

  const showPan = () => setMode("pan");
  const showNumber = () => setMode("number");
  const changeRow = (row: number) => setPan({ ...pan, row });
  const changeColumn = (column: number) => setPan({ ...pan, column });
  const inputSteppers =
    mode === "pan" ? (
      <>
        <ZigStepper label={configuration.rowLabel} value={pan.row} max={configuration.maxIndex} onChange={changeRow} />
        <ZigStepper
          label={configuration.columnLabel}
          value={pan.column}
          max={configuration.maxIndex}
          onChange={changeColumn}
        />
      </>
    ) : (
      <ZigStepper
        label={configuration.numberLabel}
        value={tallyNumber}
        max={configuration.maxNumber}
        onChange={setTallyNumber}
      />
    );
  const walkBody =
    mode === "pan" ? (
      <ZigPanWalk configuration={configuration} pan={pan} />
    ) : (
      <ZigNumberWalk configuration={configuration} tallyNumber={tallyNumber} />
    );
  const panButtonClassName = lab.segmentItem({ active: mode === "pan" });
  const numberButtonClassName = lab.segmentItem({ active: mode === "number" });
  return (
    <LabCard tone={LAB_TONES.secondary} heading={configuration}>
      <div className={LAB_LOOKS.segment}>
        <button type={BUTTON_TYPE} onClick={showPan} className={panButtonClassName}>
          {configuration.panModeLabel}
        </button>
        <button type={BUTTON_TYPE} onClick={showNumber} className={numberButtonClassName}>
          {configuration.numberModeLabel}
        </button>
      </div>

      <div className={zig.layout()}>
        <div className={zig.panel()}>
          <div className={zig.row()}>{inputSteppers}</div>
          {walkBody}
          <div {...ZIG_LOOKUP_CARD_GOOD_VERDICT}>
            <RichMathText text={fillSlots(configuration.roundTrip, { ...panSlots(shown), k: code })} />
          </div>
        </div>
        <ZigSourceArray configuration={configuration} pan={shown} />
      </div>
    </LabCard>
  );
}
