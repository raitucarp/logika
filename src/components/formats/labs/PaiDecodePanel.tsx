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
  readonly config: PaiBenchConfig;
  readonly names: PaiNames;
  readonly code: number;
  readonly onCode: (code: number) => void;
}

/** Code → drawer: climb the ladder of triangular numbers to the last one not above the code, then n and m follow. */
export function PaiDecodePanel({ config, names, code, onCode }: PaiDecodePanelProps) {
  const { s, t, next, n, m } = decodeSteps(code);
  const pair = fill(names.pairTemplate, { n, m });
  const isInside = n < config.size && m < config.size;
  const rungTone = (i: number) =>
    match(i)
      .when((k) => k === s, () => "chosen" as const)
      .when((k) => k < s, () => "below" as const)
      .otherwise(() => "above" as const);

  const previousCode = () => onCode(code - 1);
  const changeCode = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => onCode(Number(target.value));
  const nextCode = () => onCode(code + 1);
  const ladderRungs = map(ladder(s + 2), (v, i) => (
    <span key={i} className={pai.rung({ tone: rungTone(i) })}>{v}</span>
  ));
  const resultClassName = pai.step({ tone: isInside ? "result" : "warn" });
  const resultText = fill(isInside ? config.foundLine : config.outsideLine, { code, pair, herb: herbOf(names, { n, m }) });
  return (
    <>
      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{config.codeLabel}</span>
        <div className={pai.sliderRow()}>
          <button type="button" aria-label={config.stepBackLabel} onClick={previousCode} className={lab.toggle({ shape: "circle", outlined: true })}>
            <Minus className="mx-auto h-4 w-4" />
          </button>
          <input type="range" min={config.code.min} max={config.code.max} value={code} onChange={changeCode} className={pai.slider()} aria-label={config.codeLabel} />
          <button type="button" aria-label={config.stepForwardLabel} onClick={nextCode} className={lab.toggle({ shape: "circle", outlined: true })}>
            <Plus className="mx-auto h-4 w-4" />
          </button>
        </div>
        <div className="flex justify-center"><span className={pai.value()}>{code}</span></div>
      </div>

      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{config.ladderLabel}</span>
        <div className={pai.ladder()}>
          {ladderRungs}
        </div>
      </div>

      <div className={pai.steps()}>
        <div className={pai.step({ tone: "triangle" })}><RichMathText text={fill(config.ladderStep, { code, t, s, next })} /></div>
        <div className={pai.step({ tone: "aisle" })}><RichMathText text={fill(config.rowStep, { code, t, n })} /></div>
        <div className={pai.step({ tone: "aisle" })}><RichMathText text={fill(config.colStep, { s, n, m })} /></div>
        <div className={resultClassName}>
          <RichMathText text={resultText} />
        </div>
      </div>
    </>
  );
}
