import React from "react";
import type { GraphEdge, GraphViewsConfiguration } from "@/data/schema/graphs-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { hasEdge } from "./graph-graph-math";
import { fillTex } from "./relation-set-math";
import { graph } from "./GraphsLabs.styles";

interface GraphFocusReadoutProps {
  readonly configuration: GraphViewsConfiguration;
  readonly edges: GraphEdge[];
  readonly focus: GraphEdge | null;
}

/** Says whether the pair in focus is an edge of the graph. */
export function GraphFocusReadout({ configuration, edges, focus }: GraphFocusReadoutProps) {
  const readout = focus
    ? fillTex(hasEdge(edges, focus.from, focus.to) ? configuration.inTemplate : configuration.outTemplate, {
        x: focus.from,
        y: focus.to,
      })
    : null;
  const isFocusDrawn = focus !== null && hasEdge(edges, focus.from, focus.to);
  const focusTone = isFocusDrawn ? "member" : "outsider";
  const readoutClassName = graph.readout({ tone: readout === null ? "idle" : focusTone });
  const readoutBody = readout === null ? <RichMathText text={configuration.focusPrompt} /> : <MathTex tex={readout} />;
  return <div className={readoutClassName}>{readoutBody}</div>;
}
