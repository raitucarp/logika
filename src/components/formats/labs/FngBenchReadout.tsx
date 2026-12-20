"use client";

import React from "react";
import { isEmpty, join, map, size } from "lodash-es";
import type { FngBenchConfig, FngNames } from "@/data/schema/function-graphs-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { dotsTex, fillSlots, membersTex, type Dot } from "./fng-graph-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { fng } from "./FunctionGraphsLabs.styles";

interface FngBenchReadoutProps {
  readonly config: FngBenchConfig;
  readonly names: FngNames;
  readonly chosen: string[];
  readonly kept: Dot[];
  readonly image: string[];
  readonly merged: { y: string; xs: string[] }[];
  readonly isWhole: boolean;
}

const FNG_BENCH_READOUT_DEFINITION = { className: "text-sm leading-relaxed text-ink-soft" } as const;

/** The two answers of the bench, written exactly as defined: f↾C (a set of pairs) and f[C] (a set of rows). */
export function FngBenchReadout({ config, names, chosen, kept, image, merged, isWhole }: FngBenchReadoutProps) {
  const { fn, subset: c, domain: a } = names;
  const lead = isWhole ? a : c;
  const tag = isWhole ? `\\quad (${c} = ${a})` : `\\quad (${c} = ${membersTex(chosen)})`;
  const rangeTex = `\\operatorname{ran} ${fn} = ${fn}[\\operatorname{dom} ${fn}] = ${fn}[${a}] = ${membersTex(image)}`;
  const rangeLine = isWhole ? <MathTex tex={rangeTex} /> : null;
  const emptyNote = isEmpty(chosen) ? <RichLine className={fng.note()} text={config.emptyNote} /> : null;
  const rangeNote = isWhole ? <RichLine className={fng.note()} text={config.rangeNote} /> : null;
  const mergeNotes = map(merged, ({ y, xs }) => {
    const mergeText = fillSlots(config.mergeNote, { xs: join(xs, ", "), y });
    return <RichLine key={y} className={fng.note()} text={mergeText} />;
  });
  const restrictionTex = `${fn} \\restriction ${lead} = ${dotsTex(kept)}${tag}`;
  const imageTex = `${fn}[${lead}] = ${membersTex(image)}`;
  return (
    <div className={fng.panel()}>
      <div className={LAB_STACKS.close}>
        <span className={LAB_LOOKS.smallCapsLabel}>
          <RichMathText text={config.restrictLabel} />
        </span>
        <RichLine className={FNG_BENCH_READOUT_DEFINITION.className} text={config.restrictDefinition} />
        <FormulaBox className={fng.texStack()} tex={restrictionTex} />
      </div>
      <div className={LAB_STACKS.close}>
        <span className={LAB_LOOKS.smallCapsLabel}>
          <RichMathText text={config.imageLabel} />
        </span>
        <RichLine className={FNG_BENCH_READOUT_DEFINITION.className} text={config.imageDefinition} />
        <div className={fng.texStack()}>
          <MathTex tex={imageTex} />
          {rangeLine}
        </div>
      </div>
      <RichLine
        className={fng.verdict({ ok: !isEmpty(chosen) })}
        text={fillSlots(config.countTemplate, { c: String(size(chosen)), k: String(size(image)) })}
      />
      {emptyNote}
      {rangeNote}
      {mergeNotes}
    </div>
  );
}
