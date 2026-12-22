"use client";

import React, { useState } from "react";
import { PiXBold } from "react-icons/pi";
import { head, includes, isEmpty, map } from "lodash-es";
import type { GraphEdge, GraphViewsConfiguration } from "@/data/schema/graphs-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { edgeKey, hasEdge, pairTex, sameEdge, vertexSetTex } from "./graph-graph-math";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { graph } from "./GraphsLabs.styles";

interface GraphPairListProps {
  readonly configuration: GraphViewsConfiguration;
  readonly vertices: string[];
  readonly edges: GraphEdge[];
  readonly focus: GraphEdge | null;
  readonly onFocus: (edge: GraphEdge | null) => void;
  readonly onToggle: (from: string, to: string) => void;
}

const GRAPH_PAIR_LIST = {
  opening: { tex: "E = \\{" },
  closing: { tex: "\\}" },
  addButton: { type: BUTTON_TYPE, className: lab.toggle({ shape: "pill", active: true }) },
} as const;

const renderVertexOption = (vertice: string) => (
  <option key={vertice} value={vertice}>
    {vertice}
  </option>
);

type SetFunction = (vertex: string) => void;

/** First face of the graph: V and E written as sets; chips remove a pair, the picker adds one. */
export function GraphPairList({ configuration, vertices, edges, focus, onFocus, onToggle }: GraphPairListProps) {
  const [fromPick, setFromPick] = useState(head(vertices) ?? "");
  const [toPick, setToPick] = useState(head(vertices) ?? "");
  const from = includes(vertices, fromPick) ? fromPick : (head(vertices) ?? "");
  const to = includes(vertices, toPick) ? toPick : (head(vertices) ?? "");

  const add = () => {
    if (!from || !to || hasEdge(edges, from, to)) return;
    onToggle(from, to);
  };

  const picker = (value: string, set: SetFunction, label: string) => {
    const chooseEnd = ({ target }: React.ChangeEvent<HTMLSelectElement, HTMLSelectElement>) => set(target.value);
    const vertexOptions = map(vertices, renderVertexOption);
    return (
      <select aria-label={label} value={value} onChange={chooseEnd} className={graph.select()}>
        {vertexOptions}
      </select>
    );
  };

  const clearFocus = () => onFocus(null);
  const emptyNote = isEmpty(edges) ? <span className={LAB_LOOKS.smallLabel}>{configuration.emptyPairs}</span> : null;
  const renderPairChip = (edge: GraphEdge) => {
    const hoverPair = () => onFocus(edge);
    const focusPair = () => onFocus(edge);
    const removePair = () => onToggle(edge.from, edge.to);
    const pairChipClassName = graph.chip({ lit: focus !== null && sameEdge(focus, edge) });
    return (
      <button
        key={edgeKey(edge)}
        type={BUTTON_TYPE}
        title={configuration.removeLabel}
        onMouseEnter={hoverPair}
        onFocus={focusPair}
        onClick={removePair}
        className={pairChipClassName}
      >
        <MathTex tex={pairTex(edge)} />
        <PiXBold className={graph.chipX()} />
      </button>
    );
  };
  const pairChips = map(edges, renderPairChip);
  return (
    <div className={graph.frame()}>
      <div className={graph.frameTitle()}>{configuration.pairsLabel}</div>
      <FormulaBox className={graph.setBox()} tex={vertexSetTex(vertices)} />
      <div className={graph.chips()} onMouseLeave={clearFocus}>
        <MathTex {...GRAPH_PAIR_LIST.opening} />
        {emptyNote}
        {pairChips}
        <MathTex {...GRAPH_PAIR_LIST.closing} />
      </div>
      <LabelledRow className={graph.row()} label={configuration.fromLabel} labelClassName={LAB_LOOKS.smallLabel}>
        {picker(from, setFromPick, configuration.fromLabel)}
        <span className={LAB_LOOKS.smallLabel}>{configuration.toLabel}</span>
        {picker(to, setToPick, configuration.toLabel)}
        <button {...GRAPH_PAIR_LIST.addButton} onClick={add}>
          <RichMathText text={configuration.addLabel} />
        </button>
      </LabelledRow>
    </div>
  );
}
