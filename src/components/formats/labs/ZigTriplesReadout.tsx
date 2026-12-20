"use client";

import React from "react";
import type { ZigTriplesConfiguration } from "@/data/schema/zigzag-lab";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import { fillSlots, panTex, tripleCode, tripleOf, tripleRow, tripleTex, type Triple } from "./zig-math";
import { zig } from "./ZigzagLabs.styles";

interface ZigTriplesReadoutProps {
  readonly configuration: ZigTriplesConfiguration;
  readonly triple: Triple;
  readonly count: number;
}

/** The two zig-zags behind a triple's number: pair → row of the big field, then ⟨row, k⟩ → number; and the number read back. */
export function ZigTriplesReadout({ configuration, triple, count }: ZigTriplesReadoutProps) {
  const row = tripleRow(triple);
  const code = tripleCode(triple);
  const back = tripleOf(code);
  const slots = { pair: panTex(triple.pair), row, k: triple.third, triple: tripleTex(triple), code };
  const verdictClassName = zig.verdict({ tone: code < count ? "good" : "wait" });
  return (
    <div className={zig.panel()}>
      <div className={zig.readout()}>
        <RichLine text={fillSlots(configuration.rowTemplate, slots)} />
        <RichLine text={fillSlots(configuration.cellTemplate, slots)} />
      </div>
      <div className={verdictClassName}>
        <RichMathText text={fillSlots(configuration.codeTemplate, slots)} />
      </div>
      <RichLine
        className={zig.note()}
        text={fillSlots(configuration.backTemplate, { code, triple: tripleTex(back) })}
      />
      <RichLine className={zig.note()} text={fillSlots(configuration.heapsTemplate, { count })} />
      <RichLine className={zig.note()} text={configuration.closing} />
    </div>
  );
}
