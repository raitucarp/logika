"use client";

import React from "react";
import type { RedConverterConfig, RedSetPreset } from "@/data/schema/reduction-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { patternText, type Bit } from "./red-math";
import type { RedMode } from "./use-red-converter";
import { red } from "./ReductionLabs.styles";

interface RedConverterReadoutProps {
  config: RedConverterConfig;
  mode: RedMode;
  preset: RedSetPreset | null;
  custom: boolean;
  tex: string;
  bits: Bit[];
  finite: boolean;
  inspect: number | null;
  inspectOn: boolean;
}

/** What the sheet says: the set and its pattern (in the order of the chosen direction), one cannon's reason, and why f works. */
export function RedConverterReadout({ config, mode, preset, custom, tex, bits, finite, inspect, inspectOn }: RedConverterReadoutProps) {
  const setLine = (
    <div className={red.step({ tone: "fire" })}>
      <div className={red.row()}>
        <RichMathText text={fill(config.setLine, { set: tex })} />
        <span className={red.tag({ finite })}>{finite ? config.finiteTag : config.infiniteTag}</span>
        {preset && <span className={red.tag({ finite: true })}>{preset.name}</span>}
      </div>
    </div>
  );
  const patternLine = (
    <div className="space-y-1">
      <p className="text-sm text-ink"><RichMathText text={config.patternLine} /></p>
      <div className={red.patternStrip()}>{patternText(bits)}</div>
    </div>
  );
  const inspectLine =
    inspect === null ? config.inspectHint : fill(inspectOn ? config.memberLine : config.nonMemberLine, { n: inspect });

  return (
    <div className={red.layout()}>
      <div className={red.panel()}>
        {mode === "set" ? <>{setLine}{patternLine}</> : <>{patternLine}{setLine}</>}
        <p className={red.step({ tone: inspect !== null && inspectOn ? "fire" : "plain" })}><RichMathText text={inspectLine} /></p>
      </div>
      <div className={red.panel()}>
        {mode === "set" ? (
          <p className={red.note()}><RichMathText text={config.functionNote} /></p>
        ) : (
          <>
            <p className={red.step({ tone: "ok" })}><RichMathText text={fill(config.readBackLine, { set: tex })} /></p>
            <p className={red.step({ tone: "ok" })}><RichMathText text={fill(config.matchLine, { count: bits.length })} /></p>
            <p className={red.note()}><RichMathText text={config.surjectiveNote} /></p>
          </>
        )}
        {custom && <p className={red.step({ tone: "warn" })}><RichMathText text={fill(config.customNote, { count: bits.length })} /></p>}
      </div>
    </div>
  );
}
