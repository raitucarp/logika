"use client";

import React, { useState } from "react";
import type { ZigLookupConfig } from "@/data/schema/zigzag-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { ZigStepper } from "./ZigStepper";
import { ZigNumberWalk, ZigPanWalk } from "./ZigLookupWalk";
import { ZigSourceArray } from "./ZigSourceArray";
import { fillSlots, zigCode, zigPan, type Pan } from "./zig-math";
import { lab } from "./lab.styles";
import { zig } from "./ZigzagLabs.styles";

type Mode = "pan" | "number";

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
  const inputSteppers = mode === "pan" ? (
    <>
      <ZigStepper label={config.rowLabel} value={pan.n} max={config.maxIndex} onChange={changeRow} />
      <ZigStepper label={config.columnLabel} value={pan.m} max={config.maxIndex} onChange={changeColumn} />
    </>
  ) : (
    <ZigStepper label={config.numberLabel} value={k} max={config.maxNumber} onChange={setK} />
  );
  const walkBody = mode === "pan" ? <ZigPanWalk config={config} pan={pan} /> : <ZigNumberWalk config={config} k={k} />;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={lab.segment({ className: "w-fit" })}>
        <button type="button" onClick={showPan} className={lab.segmentItem({ active: mode === "pan" })}>{config.panModeLabel}</button>
        <button type="button" onClick={showNumber} className={lab.segmentItem({ active: mode === "number" })}>{config.numberModeLabel}</button>
      </div>

      <div className={zig.layout()}>
        <div className={zig.panel()}>
          <div className={zig.row()}>
            {inputSteppers}
          </div>
          {walkBody}
          <div className={zig.verdict({ tone: "good" })}>
            <RichMathText text={fillSlots(config.roundTrip, { ...shown, k: code })} />
          </div>
        </div>
        <ZigSourceArray config={config} pan={shown} />
      </div>
    </section>
  );
}
