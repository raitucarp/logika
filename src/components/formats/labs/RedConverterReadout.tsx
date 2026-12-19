"use client";

import React from "react";
import type { RedConverterConfig, RedSetPreset } from "@/data/schema/reduction-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { patternText, type Bit } from "./red-math";
import type { RedMode } from "./use-red-converter";
import { red } from "./ReductionLabs.styles";

interface RedConverterReadoutProps {
  readonly config: RedConverterConfig;
  readonly mode: RedMode;
  readonly preset: RedSetPreset | null;
  readonly isCustom: boolean;
  readonly tex: string;
  readonly bits: Bit[];
  readonly isFiniteSet: boolean;
  readonly inspect: number | null;
  readonly isInspectOn: boolean;
}

/** What the sheet says: the set and its pattern (in the order of the chosen direction), one cannon's reason, and why f works. */
export function RedConverterReadout({ config, mode, preset, isCustom, tex, bits, isFiniteSet, inspect, isInspectOn }: RedConverterReadoutProps) {
  const sizeTag = isFiniteSet ? config.finiteTag : config.infiniteTag;
  const presetTag = preset ? <span className={red.tag({ finite: true })}>{preset.name}</span> : null;
  const setLine = (
    <div className={red.step({ tone: "fire" })}>
      <div className={red.row()}>
        <RichMathText text={fill(config.setLine, { set: tex })} />
        <span className={red.tag({ finite: isFiniteSet })}>{sizeTag}</span>
        {presetTag}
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
    inspect === null ? config.inspectHint : fill(isInspectOn ? config.memberLine : config.nonMemberLine, { n: inspect });

  const orderedLines = mode === "set" ? <>{setLine}{patternLine}</> : <>{patternLine}{setLine}</>;
  const inspectClassName = red.step({ tone: inspect !== null && isInspectOn ? "fire" : "plain" });
  const modeNote = mode === "set" ? (
    <p className={red.note()}><RichMathText text={config.functionNote} /></p>
  ) : (
    <>
      <p className={red.step({ tone: "ok" })}><RichMathText text={fill(config.readBackLine, { set: tex })} /></p>
      <p className={red.step({ tone: "ok" })}><RichMathText text={fill(config.matchLine, { count: bits.length })} /></p>
      <p className={red.note()}><RichMathText text={config.surjectiveNote} /></p>
    </>
  );
  const customNote = isCustom ? <p className={red.step({ tone: "warn" })}><RichMathText text={fill(config.customNote, { count: bits.length })} /></p> : null;
  return (
    <div className={red.layout()}>
      <div className={red.panel()}>
        {orderedLines}
        <p className={inspectClassName}><RichMathText text={inspectLine} /></p>
      </div>
      <div className={red.panel()}>
        {modeNote}
        {customNote}
      </div>
    </div>
  );
}
