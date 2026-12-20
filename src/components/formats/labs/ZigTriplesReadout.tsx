"use client";

import React from "react";
import type { ZigTriplesConfig } from "@/data/schema/zigzag-lab";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import { fillSlots, panTex, tripleCode, tripleOf, tripleRow, tripleTex, type Triple } from "./zig-math";
import { zig } from "./ZigzagLabs.styles";

/** The two zig-zags behind a triple's number: pair → row of the big field, then ⟨row, k⟩ → number; and the number read back. */
export function ZigTriplesReadout({
  config,
  triple,
  count,
}: {
  readonly config: ZigTriplesConfig;
  readonly triple: Triple;
  readonly count: number;
}) {
  const row = tripleRow(triple);
  const code = tripleCode(triple);
  const back = tripleOf(code);
  const slots = { pair: panTex(triple.pair), row, k: triple.k, triple: tripleTex(triple), code };
  const verdictClassName = zig.verdict({ tone: code < count ? "good" : "wait" });
  return (
    <div className={zig.panel()}>
      <div className={zig.readout()}>
        <RichLine text={fillSlots(config.rowTemplate, slots)} />
        <RichLine text={fillSlots(config.cellTemplate, slots)} />
      </div>
      <div className={verdictClassName}>
        <RichMathText text={fillSlots(config.codeTemplate, slots)} />
      </div>
      <RichLine className={zig.note()} text={fillSlots(config.backTemplate, { code, triple: tripleTex(back) })} />
      <RichLine className={zig.note()} text={fillSlots(config.heapsTemplate, { count })} />
      <RichLine className={zig.note()} text={config.closing} />
    </div>
  );
}
