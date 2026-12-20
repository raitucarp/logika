"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { head, includes, isEmpty, map } from "lodash-es";
import type { GraphEdge, GraphViewsConfig } from "@/data/schema/graphs-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { edgeKey, hasEdge, pairTex, sameEdge, vertexSetTex } from "./grf-graph-math";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { grf } from "./GraphsLabs.styles";

interface GrfPairListProps {
  readonly config: GraphViewsConfig;
  readonly vertices: string[];
  readonly edges: GraphEdge[];
  readonly focus: GraphEdge | null;
  readonly onFocus: (edge: GraphEdge | null) => void;
  readonly onToggle: (from: string, to: string) => void;
}

const GRF_PAIR_LIST = {
  opening: { tex: "E = \\{" },
  closing: { tex: "\\}" },
  addButton: { type: BUTTON_TYPE, className: lab.toggle({ shape: "pill", active: true }) },
} as const;

/** First face of the graph: V and E written as sets; chips remove a pair, the picker adds one. */
export function GrfPairList({ config, vertices, edges, focus, onFocus, onToggle }: GrfPairListProps) {
  const [fromPick, setFromPick] = useState(head(vertices) ?? "");
  const [toPick, setToPick] = useState(head(vertices) ?? "");
  const from = includes(vertices, fromPick) ? fromPick : (head(vertices) ?? "");
  const to = includes(vertices, toPick) ? toPick : (head(vertices) ?? "");

  const add = () => {
    if (!from || !to || hasEdge(edges, from, to)) return;
    onToggle(from, to);
  };

  const picker = (value: string, set: (v: string) => void, label: string) => {
    const chooseEnd = ({ target }: React.ChangeEvent<HTMLSelectElement, HTMLSelectElement>) => set(target.value);
    const vertexOptions = map(vertices, (v) => (
      <option key={v} value={v}>
        {v}
      </option>
    ));
    return (
      <select aria-label={label} value={value} onChange={chooseEnd} className={grf.select()}>
        {vertexOptions}
      </select>
    );
  };

  const clearFocus = () => onFocus(null);
  const emptyNote = isEmpty(edges) ? <span className={LAB_LOOKS.smallLabel}>{config.emptyPairs}</span> : null;
  const pairChips = map(edges, (e) => {
    const hoverPair = () => onFocus(e);
    const focusPair = () => onFocus(e);
    const removePair = () => onToggle(e.from, e.to);
    const pairChipClassName = grf.chip({ lit: focus !== null && sameEdge(focus, e) });
    return (
      <button
        key={edgeKey(e)}
        type={BUTTON_TYPE}
        title={config.removeLabel}
        onMouseEnter={hoverPair}
        onFocus={focusPair}
        onClick={removePair}
        className={pairChipClassName}
      >
        <MathTex tex={pairTex(e)} />
        <X className={grf.chipX()} />
      </button>
    );
  });
  return (
    <div className={grf.frame()}>
      <div className={grf.frameTitle()}>{config.pairsLabel}</div>
      <FormulaBox className={grf.setBox()} tex={vertexSetTex(vertices)} />
      <div className={grf.chips()} onMouseLeave={clearFocus}>
        <MathTex {...GRF_PAIR_LIST.opening} />
        {emptyNote}
        {pairChips}
        <MathTex {...GRF_PAIR_LIST.closing} />
      </div>
      <LabelledRow className={grf.row()} label={config.fromLabel} labelClassName={LAB_LOOKS.smallLabel}>
        {picker(from, setFromPick, config.fromLabel)}
        <span className={LAB_LOOKS.smallLabel}>{config.toLabel}</span>
        {picker(to, setToPick, config.toLabel)}
        <button {...GRF_PAIR_LIST.addButton} onClick={add}>
          <RichMathText text={config.addLabel} />
        </button>
      </LabelledRow>
    </div>
  );
}
