"use client";

import React from "react";
import type { RedConverterConfig, RedSetPreset } from "@/data/schema/reduction-lab";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { patternText, type Bit } from "./red-math";
import type { RedMode } from "./use-red-converter";
import { LAB_STACKS } from "./lab-looks";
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

const RED_CONVERTER_READOUT = {
  finiteTag: { className: red.tag({ finite: true }) },
  fireStep: { className: red.step({ tone: "fire" }) },
  patternNote: { className: "text-sm text-ink" },
  okStep: { className: red.step({ tone: "ok" }) },
  warnStep: { className: red.step({ tone: "warn" }) },
} as const;

/** What the sheet says: the set and its pattern (in the order of the chosen direction), one cannon's reason, and why f works. */
export function RedConverterReadout({
  config,
  mode,
  preset,
  isCustom,
  tex,
  bits,
  isFiniteSet,
  inspect,
  isInspectOn,
}: RedConverterReadoutProps) {
  const sizeTag = isFiniteSet ? config.finiteTag : config.infiniteTag;
  const presetTag = preset ? <span {...RED_CONVERTER_READOUT.finiteTag}>{preset.name}</span> : null;
  const setLine = (
    <div {...RED_CONVERTER_READOUT.fireStep}>
      <div className={red.row()}>
        <RichMathText text={fill(config.setLine, { set: tex })} />
        <span className={red.tag({ finite: isFiniteSet })}>{sizeTag}</span>
        {presetTag}
      </div>
    </div>
  );
  const patternLine = (
    <div className={LAB_STACKS.closest}>
      <RichLine className={RED_CONVERTER_READOUT.patternNote.className} text={config.patternLine} />
      <div className={red.patternStrip()}>{patternText(bits)}</div>
    </div>
  );
  const inspectLine = inspect === null ? config.inspectHint : fill(isInspectOn ? config.memberLine : config.nonMemberLine, { n: inspect });

  const orderedLines =
    mode === "set" ? (
      <>
        {setLine}
        {patternLine}
      </>
    ) : (
      <>
        {patternLine}
        {setLine}
      </>
    );
  const inspectClassName = red.step({ tone: inspect !== null && isInspectOn ? "fire" : "plain" });
  const modeNote =
    mode === "set" ? (
      <RichLine className={red.note()} text={config.functionNote} />
    ) : (
      <>
        <RichLine className={RED_CONVERTER_READOUT.okStep.className} text={fill(config.readBackLine, { set: tex })} />
        <RichLine className={RED_CONVERTER_READOUT.okStep.className} text={fill(config.matchLine, { count: bits.length })} />
        <RichLine className={red.note()} text={config.surjectiveNote} />
      </>
    );
  const customNote = isCustom ? (
    <RichLine className={RED_CONVERTER_READOUT.warnStep.className} text={fill(config.customNote, { count: bits.length })} />
  ) : null;
  return (
    <div className={red.layout()}>
      <div className={red.panel()}>
        {orderedLines}
        <RichLine className={inspectClassName} text={inspectLine} />
      </div>
      <div className={red.panel()}>
        {modeNote}
        {customNote}
      </div>
    </div>
  );
}
