"use client";

import React, { useState } from "react";
import type { ZigLookupConfig } from "@/data/schema/zigzag-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { ZigStepper } from "./ZigStepper";
import { ZigNumberWalk, ZigPanWalk } from "./ZigLookupWalk";
import { ZigSourceArray } from "./ZigSourceArray";
import { fillSlots, zigCode, zigPan, type Pan } from "./zig-math";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { zig } from "./ZigzagLabs.styles";

type Mode = "pan" | "number";

const ZIG_LOOKUP_CARD_GOOD_VERDICT = { className: zig.verdict({ tone: "good" }) } as const;

/** Lab 2 · Nurul's tally book: from a pan to its number by walking the short diagonals, and from a number back to its pan. */
export function ZigLookupCard({ config }: { readonly config: ZigLookupConfig }) {
  const [mode, setMode] = useState<Mode>("pan");
  const [pan, setPan] = useState<Pan>(config.start.pan);
  const [k, setK] = useState(config.start.k);
  const shown = mode === "pan" ? pan : zigPan(k);
  const code = mode === "pan" ? zigCode(pan) : k;

  const showPan = () => setMode("pan");
  const showNumber = () => setMode("number");
  const changeRow = (n: number) => setPan({ ...pan, n });
  const changeColumn = (m: number) => setPan({ ...pan, m });
  const inputSteppers =
    mode === "pan" ? (
      <>
        <ZigStepper label={config.rowLabel} value={pan.n} max={config.maxIndex} onChange={changeRow} />
        <ZigStepper label={config.columnLabel} value={pan.m} max={config.maxIndex} onChange={changeColumn} />
      </>
    ) : (
      <ZigStepper label={config.numberLabel} value={k} max={config.maxNumber} onChange={setK} />
    );
  const walkBody = mode === "pan" ? <ZigPanWalk config={config} pan={pan} /> : <ZigNumberWalk config={config} k={k} />;
  const panButtonClassName = lab.segmentItem({ active: mode === "pan" });
  const numberButtonClassName = lab.segmentItem({ active: mode === "number" });
  return (
    <LabCard tone={LAB_TONES.secondary} heading={config}>
      <div className={LAB_LOOKS.segment}>
        <button type={BUTTON_TYPE} onClick={showPan} className={panButtonClassName}>
          {config.panModeLabel}
        </button>
        <button type={BUTTON_TYPE} onClick={showNumber} className={numberButtonClassName}>
          {config.numberModeLabel}
        </button>
      </div>

      <div className={zig.layout()}>
        <div className={zig.panel()}>
          <div className={zig.row()}>{inputSteppers}</div>
          {walkBody}
          <div {...ZIG_LOOKUP_CARD_GOOD_VERDICT}>
            <RichMathText text={fillSlots(config.roundTrip, { ...shown, k: code })} />
          </div>
        </div>
        <ZigSourceArray config={config} pan={shown} />
      </div>
    </LabCard>
  );
}
