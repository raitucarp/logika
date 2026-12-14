"use client";

import React from "react";
import { isEmpty, join, map, size } from "lodash-es";
import type { FngBenchConfig, FngNames } from "@/data/schema/function-graphs-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { dotsTex, fillSlots, membersTex, type Dot } from "./fng-graph-math";
import { lab } from "./lab.styles";
import { fng } from "./FunctionGraphsLabs.styles";

interface FngBenchReadoutProps {
  config: FngBenchConfig;
  names: FngNames;
  chosen: string[];
  kept: Dot[];
  image: string[];
  merged: { y: string; xs: string[] }[];
  whole: boolean;
}

/** The two answers of the bench, written exactly as defined: f↾C (a set of pairs) and f[C] (a set of rows). */
export function FngBenchReadout({ config, names, chosen, kept, image, merged, whole }: FngBenchReadoutProps) {
  const { fn, subset: c, domain: a } = names;
  const lead = whole ? a : c;
  const tag = whole ? `\\quad (${c} = ${a})` : `\\quad (${c} = ${membersTex(chosen)})`;
  return (
    <div className={fng.panel()}>
      <div className="space-y-1.5">
        <span className={lab.label({ size: "xs", caps: true })}><RichMathText text={config.restrictLabel} /></span>
        <p className="text-sm leading-relaxed text-ink-soft"><RichMathText text={config.restrictDefinition} /></p>
        <div className={fng.texStack()}>
          <MathTex tex={`${fn} \\restriction ${lead} = ${dotsTex(kept)}${tag}`} />
        </div>
      </div>
      <div className="space-y-1.5">
        <span className={lab.label({ size: "xs", caps: true })}><RichMathText text={config.imageLabel} /></span>
        <p className="text-sm leading-relaxed text-ink-soft"><RichMathText text={config.imageDefinition} /></p>
        <div className={fng.texStack()}>
          <MathTex tex={`${fn}[${lead}] = ${membersTex(image)}`} />
          {whole && <MathTex tex={`\\operatorname{ran} ${fn} = ${fn}[\\operatorname{dom} ${fn}] = ${fn}[${a}] = ${membersTex(image)}`} />}
        </div>
      </div>
      <p className={fng.verdict({ ok: !isEmpty(chosen) })}>
        <RichMathText text={fillSlots(config.countTemplate, { c: String(size(chosen)), k: String(size(image)) })} />
      </p>
      {isEmpty(chosen) && <p className={fng.note()}><RichMathText text={config.emptyNote} /></p>}
      {whole && <p className={fng.note()}><RichMathText text={config.rangeNote} /></p>}
      {map(merged, (m) => (
        <p key={m.y} className={fng.note()}>
          <RichMathText text={fillSlots(config.mergeNote, { xs: join(m.xs, ", "), y: m.y })} />
        </p>
      ))}
    </div>
  );
}
