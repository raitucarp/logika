"use client";

import React from "react";
import { Minus, Plus } from "lucide-react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { PaiBenchConfig, PaiNames } from "@/data/schema/pairing-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { decodeSteps, herbOf, ladder } from "./pai-math";
import { lab } from "./lab.styles";
import { pai } from "./PairingLabs.styles";

interface PaiDecodePanelProps {
  config: PaiBenchConfig;
  names: PaiNames;
  code: number;
  onCode: (code: number) => void;
}

/** Code → drawer: climb the ladder of triangular numbers to the last one not above the code, then n and m follow. */
export function PaiDecodePanel({ config, names, code, onCode }: PaiDecodePanelProps) {
  const { s, t, next, n, m } = decodeSteps(code);
  const pair = fill(names.pairTemplate, { n, m });
  const inside = n < config.size && m < config.size;
  const rungTone = (i: number) =>
    match(i)
      .when((k) => k === s, () => "chosen" as const)
      .when((k) => k < s, () => "below" as const)
      .otherwise(() => "above" as const);

  return (
    <>
      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{config.codeLabel}</span>
        <div className={pai.sliderRow()}>
          <button type="button" aria-label={config.stepBackLabel} onClick={() => onCode(code - 1)} className={lab.toggle({ shape: "circle", outlined: true })}>
            <Minus className="mx-auto h-4 w-4" />
          </button>
          <input type="range" min={config.code.min} max={config.code.max} value={code} onChange={(e) => onCode(Number(e.target.value))} className={pai.slider()} aria-label={config.codeLabel} />
          <button type="button" aria-label={config.stepForwardLabel} onClick={() => onCode(code + 1)} className={lab.toggle({ shape: "circle", outlined: true })}>
            <Plus className="mx-auto h-4 w-4" />
          </button>
        </div>
        <div className="flex justify-center"><span className={pai.value()}>{code}</span></div>
      </div>

      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{config.ladderLabel}</span>
        <div className={pai.ladder()}>
          {map(ladder(s + 2), (v, i) => (
            <span key={i} className={pai.rung({ tone: rungTone(i) })}>{v}</span>
          ))}
        </div>
      </div>

      <div className={pai.steps()}>
        <div className={pai.step({ tone: "triangle" })}><RichMathText text={fill(config.ladderStep, { code, t, s, next })} /></div>
        <div className={pai.step({ tone: "aisle" })}><RichMathText text={fill(config.rowStep, { code, t, n })} /></div>
        <div className={pai.step({ tone: "aisle" })}><RichMathText text={fill(config.colStep, { s, n, m })} /></div>
        <div className={pai.step({ tone: inside ? "result" : "warn" })}>
          <RichMathText text={fill(inside ? config.foundLine : config.outsideLine, { code, pair, herb: herbOf(names, { n, m }) })} />
        </div>
      </div>
    </>
  );
}
