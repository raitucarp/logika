"use client";

import React from "react";
import { isEmpty, join, map, size } from "lodash-es";
import type { FunctionGraphBenchConfiguration, FunctionGraphNames } from "@/data/schema/function-graphs-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { dotsTex, fillSlots, membersTex } from "./function-graph-graph-math";
import { type Dot } from "./function-graph-dots";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { functionGraph } from "./FunctionGraphsLabs.styles";

interface RenderRichLineInput {
  y: string;
  xValues: string[];
}

interface FunctionGraphBenchReadoutProps {
  readonly configuration: FunctionGraphBenchConfiguration;
  readonly names: FunctionGraphNames;
  readonly chosen: string[];
  readonly kept: Dot[];
  readonly image: string[];
  readonly merged: { y: string; xValues: string[] }[];
  readonly isWhole: boolean;
}

const FUNCTION_GRAPH_BENCH_READOUT_DEFINITION = { className: "text-sm leading-relaxed text-ink-soft" } as const;

/** The two answers of the bench, written exactly as defined: f↾C (a set of pairs) and f[C] (a set of rows). */
export function FunctionGraphBenchReadout({
  configuration,
  names,
  chosen,
  kept,
  image,
  merged,
  isWhole,
}: FunctionGraphBenchReadoutProps) {
  const { functionLetter, subset: subsetName, domain: domainName } = names;
  const lead = isWhole ? domainName : subsetName;
  const tag = isWhole ? `\\quad (${subsetName} = ${domainName})` : `\\quad (${subsetName} = ${membersTex(chosen)})`;
  const rangeTex = `\\operatorname{ran} ${functionLetter} = ${functionLetter}[\\operatorname{dom} ${functionLetter}] = ${functionLetter}[${domainName}] = ${membersTex(image)}`;
  const rangeLine = isWhole ? <MathTex tex={rangeTex} /> : null;
  const emptyNote = isEmpty(chosen) ? (
    <RichLine className={functionGraph.note()} text={configuration.emptyNote} />
  ) : null;
  const rangeNote = isWhole ? <RichLine className={functionGraph.note()} text={configuration.rangeNote} /> : null;
  const renderRichLine = ({ y, xValues }: RenderRichLineInput) => {
    const mergeText = fillSlots(configuration.mergeNote, { xs: join(xValues, ", "), y });
    return <RichLine key={y} className={functionGraph.note()} text={mergeText} />;
  };
  const mergeNotes = map(merged, renderRichLine);
  const restrictionTex = `${functionLetter} \\restriction ${lead} = ${dotsTex(kept)}${tag}`;
  const imageTex = `${functionLetter}[${lead}] = ${membersTex(image)}`;
  return (
    <div className={functionGraph.panel()}>
      <div className={LAB_STACKS.close}>
        <span className={LAB_LOOKS.smallCapsLabel}>
          <RichMathText text={configuration.restrictLabel} />
        </span>
        <RichLine
          className={FUNCTION_GRAPH_BENCH_READOUT_DEFINITION.className}
          text={configuration.restrictDefinition}
        />
        <FormulaBox className={functionGraph.texStack()} tex={restrictionTex} />
      </div>
      <div className={LAB_STACKS.close}>
        <span className={LAB_LOOKS.smallCapsLabel}>
          <RichMathText text={configuration.imageLabel} />
        </span>
        <RichLine className={FUNCTION_GRAPH_BENCH_READOUT_DEFINITION.className} text={configuration.imageDefinition} />
        <div className={functionGraph.texStack()}>
          <MathTex tex={imageTex} />
          {rangeLine}
        </div>
      </div>
      <RichLine
        className={functionGraph.verdict({ ok: !isEmpty(chosen) })}
        text={fillSlots(configuration.countTemplate, { c: String(size(chosen)), k: String(size(image)) })}
      />
      {emptyNote}
      {rangeNote}
      {mergeNotes}
    </div>
  );
}
